import { FieldValue, type DocumentData, type Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { notifyCompany } from "@/lib/mail";
import { postOrigin } from "@/lib/origin";
import { bookingAmount, rupees } from "@/lib/payments";
import { errorResponse, getProfile, HttpError, requireUser } from "@/lib/server-auth";
import { isValidPoint, timeSlots, tradeBySlug, type Booking, type BookingStatus } from "@/lib/trades";
import { isSubscriptionActive, isValidIndianPhone } from "@/lib/utils";
import { isYmd, todayYmd } from "@/lib/availability";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
const millis = (t: unknown) => (t as Timestamp | undefined)?.toMillis?.() ?? null;
const isStorageUrl = (u: unknown): u is string =>
  typeof u === "string" && /^https:\/\/(firebasestorage\.googleapis\.com|[a-z0-9.-]+\.firebasestorage\.app)\//.test(u) && u.length < 1200;

/** workerCharge: only needed for bookings from before amounts were saved */
function serialize(id: string, d: DocumentData, workerCharge?: unknown): Booking {
  const amount = bookingAmount(d, workerCharge);
  return {
    id,
    trade: d.trade,
    tradeTitle: d.tradeTitle,
    workerId: d.workerId,
    workerName: d.workerName,
    customerId: d.customerId,
    customerName: d.customerName,
    customerPhone: d.customerPhone,
    area: d.area ?? null,
    address: d.address,
    problem: d.problem,
    suggestions: d.suggestions,
    preferredDate: d.preferredDate,
    timeSlot: d.timeSlot,
    photos: d.photos ?? [],
    status: d.status,
    workerNote: d.workerNote,
    postponed: Boolean(d.postponed),
    source: d.source,
    amount,
    amountFixed: d.amountFixed ?? (d.amount === undefined && amount !== null),
    paid: d.paymentStatus === "paid",
    paidAt: millis(d.paidAt),
    paymentTest: Boolean(d.paymentTest),
    createdAt: millis(d.createdAt),
    updatedAt: millis(d.updatedAt),
  };
}

const newestFirst = (a: Booking, b: Booking) => (b.createdAt ?? 0) - (a.createdAt ?? 0);

/**
 * GET ?as=customer → my booking requests (worker phone shown once accepted)
 * GET ?as=worker   → requests sent to me; until my ₹50 membership is paid only a short preview
 */
export async function GET(req: Request) {
  try {
    const user = await requireUser(req);
    const as = new URL(req.url).searchParams.get("as") === "worker" ? "worker" : "customer";
    const db = adminDb();

    if (as === "customer") {
      const snap = await db.collection("bookings").where("customerId", "==", user.uid).limit(200).get();
      const rows = snap.docs.map((d) => ({ id: d.id, d: d.data() }));
      // reveal the worker's phone number only after they accepted
      const accepted = new Set(rows.filter(({ d }) => d.status === "accepted" || d.status === "completed").map(({ d }) => String(d.workerId)));
      const needed = [...new Set([...accepted, ...rows.filter(({ d }) => d.amount === undefined).map(({ d }) => String(d.workerId))])];
      const phones = new Map<string, string>();
      const charges = new Map<string, unknown>();
      if (needed.length) {
        const docs = await db.getAll(...needed.map((id) => db.collection("users").doc(id)));
        docs.forEach((doc) => {
          if (!doc.exists) return;
          charges.set(doc.id, doc.data()?.visitCharge);
          if (accepted.has(doc.id)) phones.set(doc.id, String(doc.data()?.phone || ""));
        });
      }
      const items = rows.map(({ id, d }) => serialize(id, d, charges.get(d.workerId))).sort(newestFirst);
      return Response.json({
        items: items.map((b) => ({ ...b, workerPhone: phones.get(b.workerId) || undefined, customerPhone: undefined })),
      });
    }

    const profile = await getProfile(user.uid);
    if (profile?.role !== "worker") throw new HttpError(403, "Workers only");
    const snap = await db.collection("bookings").where("workerId", "==", user.uid).limit(200).get();
    const items = snap.docs.map((d) => serialize(d.id, d.data(), profile.visitCharge)).sort(newestFirst);
    if (!isSubscriptionActive(profile.subscription)) {
      // preview only: who and where — details unlock after paying
      return Response.json({
        locked: true,
        items: items
          .filter((b) => b.status === "pending")
          .map((b) => ({ id: b.id, tradeTitle: b.tradeTitle, trade: b.trade, customerName: b.customerName.split(/\s+/)[0], area: b.area ? { label: b.area.label } : null, status: b.status, createdAt: b.createdAt })),
      });
    }
    return Response.json({ locked: false, items });
  } catch (e) {
    return errorResponse(e);
  }
}

/** A signed-in customer sends a booking request to one worker. */
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const body = await req.json().catch(() => ({}));
    const db = adminDb();

    const customer = await getProfile(user.uid);
    if (!customer) throw new HttpError(403, "Please complete your registration first");

    const trade = tradeBySlug(clip(body.trade, 40));
    if (!trade) throw new HttpError(400, "Please choose a service");
    const workerId = clip(body.workerId, 128);
    if (!workerId || workerId === user.uid) throw new HttpError(400, "Please choose a worker");
    const workerSnap = await db.collection("users").doc(workerId).get();
    const worker = workerSnap.data();
    if (!workerSnap.exists || worker?.role !== "worker") throw new HttpError(404, "Worker not found");
    if (!Array.isArray(worker.skills) || !worker.skills.includes(trade.slug)) throw new HttpError(400, `This worker does not offer ${trade.title}`);

    const phone = clip(body.phone, 20) || customer.phone;
    const problem = clip(body.problem, 2000);
    const address = clip(body.address, 300);
    if (!isValidIndianPhone(phone)) throw new HttpError(400, "Please enter a valid 10-digit mobile number");
    if (!problem) throw new HttpError(400, "Please describe the problem");
    if (!address) throw new HttpError(400, "Please enter the work address");

    const charge = rupees(worker.visitCharge); // the price is the worker's own, never sent by the browser
    const area = body.area || {};
    const date = clip(body.preferredDate, 10);
    const data = {
      trade: trade.slug,
      tradeTitle: trade.title,
      workerId,
      workerName: String(worker.name || "Worker"),
      customerId: user.uid,
      customerName: customer.name || "Customer",
      customerPhone: phone,
      area: isValidPoint(area.lat, area.lng) ? { lat: area.lat, lng: area.lng, label: clip(area.label, 80) || "Selected area" } : null,
      address,
      problem,
      suggestions: clip(body.suggestions, 1000),
      preferredDate: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
      timeSlot: timeSlots.includes(body.timeSlot) ? body.timeSlot : timeSlots[timeSlots.length - 1],
      photos: (Array.isArray(body.photos) ? body.photos : []).filter(isStorageUrl).slice(0, 4),
      amount: charge,
      amountFixed: charge !== null,
      status: "pending" as BookingStatus,
      ...postOrigin(req, "pwa"),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    // one open request per customer, worker and service
    const open = await db.collection("bookings").where("customerId", "==", user.uid).limit(200).get();
    if (open.docs.some((d) => d.data().workerId === workerId && d.data().trade === trade.slug && ["pending", "accepted"].includes(d.data().status)))
      throw new HttpError(409, `You already have an open ${trade.title} request with ${data.workerName}. Check My bookings.`);

    const ref = await db.collection("bookings").add(data);
    await notifyCompany(`New worker booking: ${trade.title} — ${data.customerName} → ${data.workerName}`, {
      Service: trade.title,
      Customer: `${data.customerName} (${phone})`,
      Worker: data.workerName,
      Area: data.area?.label || "—",
      Address: address,
      Problem: problem,
      Suggestions: data.suggestions || "—",
      Charge: charge ? `₹${charge}` : "On inspection",
      "Preferred time": [data.preferredDate, data.timeSlot].filter(Boolean).join(" · "),
    }, data.photos, "/pwa-admin");
    return Response.json({ ok: true, id: ref.id });
  } catch (e) {
    return errorResponse(e);
  }
}

const workerMoves: Record<string, { from: BookingStatus[]; to: BookingStatus }> = {
  accept: { from: ["pending"], to: "accepted" },
  decline: { from: ["pending", "accepted"], to: "declined" },
  complete: { from: ["accepted"], to: "completed" },
};

/**
 * { id, action: accept | decline | complete | postpone | amount (worker) | cancel (customer), note?, date?, timeSlot?, amount? }
 * amount (₹) is only taken from the worker when they have no fixed charge.
 */
export async function PATCH(req: Request) {
  try {
    const user = await requireUser(req);
    const body = await req.json().catch(() => ({}));
    const ref = adminDb().collection("bookings").doc(clip(body.id, 128));
    const snap = await ref.get();
    if (!snap.exists) throw new HttpError(404, "Request not found");
    const b = snap.data()!;
    const action = String(body.action || "");
    const patch: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };

    if (action === "cancel") {
      if (b.customerId !== user.uid) throw new HttpError(403, "Not your request");
      if (!["pending", "accepted"].includes(b.status)) throw new HttpError(400, "This request can no longer be cancelled");
      patch.status = "cancelled";
    } else if (action === "postpone") {
      // worker moves the visit to another day (status stays the same)
      if (b.workerId !== user.uid) throw new HttpError(403, "Not your request");
      const profile = await getProfile(user.uid);
      if (!isSubscriptionActive(profile?.subscription)) throw new HttpError(402, "Pay ₹50 to unlock your dashboard and reply to customers");
      if (!["pending", "accepted"].includes(b.status)) throw new HttpError(400, `This request is already ${b.status}`);
      const date = clip(body.date, 10);
      if (!isYmd(date) || date < todayYmd()) throw new HttpError(400, "Choose a new date from today onwards");
      patch.preferredDate = date;
      if (timeSlots.includes(body.timeSlot)) patch.timeSlot = body.timeSlot;
      patch.postponed = true;
      patch.status = b.status;
      if (body.note !== undefined) patch.workerNote = clip(body.note, 500);
    } else if (action === "amount") {
      // a worker without a fixed charge enters (or corrects) the amount after the job
      if (b.workerId !== user.uid) throw new HttpError(403, "Not your request");
      const profile = await getProfile(user.uid);
      if (b.status !== "completed") throw new HttpError(400, "Mark the work as done first");
      if (b.paymentStatus === "paid") throw new HttpError(400, "The customer has already paid");
      if (b.amountFixed || (b.amount === undefined && rupees(profile?.visitCharge))) throw new HttpError(400, "The amount was fixed when the customer booked you");
      const amount = rupees(body.amount);
      if (!amount) throw new HttpError(400, "Enter the amount in rupees");
      patch.amount = amount;
      patch.amountFixed = false;
    } else if (workerMoves[action]) {
      if (b.workerId !== user.uid) throw new HttpError(403, "Not your request");
      const profile = await getProfile(user.uid);
      if (!isSubscriptionActive(profile?.subscription)) throw new HttpError(402, "Pay ₹50 to unlock your dashboard and reply to customers");
      const move = workerMoves[action];
      if (!move.from.includes(b.status)) throw new HttpError(400, `This request is already ${b.status}`);
      patch.status = move.to;
      if (action === "complete") {
        // freeze what the customer pays: the booked amount, or what the worker enters when it was "on inspection"
        const booked = bookingAmount(b, profile?.visitCharge);
        const entered = booked ? null : rupees(body.amount);
        if (!booked && body.amount !== undefined && !entered) throw new HttpError(400, "Enter the amount in rupees");
        patch.amount = booked ?? entered;
        patch.amountFixed = b.amountFixed ?? booked !== null;
      }
      if (body.note !== undefined) patch.workerNote = clip(body.note, 500);
    } else {
      throw new HttpError(400, "Unknown action");
    }
    // only if nobody changed (or paid) the booking in the meantime
    await ref.update(patch, { lastUpdateTime: snap.updateTime! }).catch((e: { code?: number }) => {
      throw e.code === 9 ? new HttpError(409, "This booking has just changed. Refresh and try again.") : e;
    });
    return Response.json({ ok: true, status: patch.status ?? b.status });
  } catch (e) {
    return errorResponse(e);
  }
}
