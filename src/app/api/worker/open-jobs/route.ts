import { FieldValue, type DocumentData, type Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { addDays, todayYmd } from "@/lib/availability";
import { notifyCompany } from "@/lib/mail";
import { postOrigin } from "@/lib/origin";
import { rupees } from "@/lib/payments";
import { errorResponse, getProfile, HttpError, requireUser } from "@/lib/server-auth";
import { distanceKm, isValidPoint, placeFromAddress, timeSlots, type BookingStatus, type GeoPoint, type OpenRequest } from "@/lib/trades";
import { isSubscriptionActive } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
const millis = (t: unknown) => (t as Timestamp | undefined)?.toMillis?.() ?? null;
/** the request's map point, or (older requests) the town named in its address */
const whereOf = (d: DocumentData): GeoPoint | null =>
  isValidPoint(d.location?.lat, d.location?.lng) ? { lat: d.location.lat, lng: d.location.lng, label: clip(d.location.label, 80) || "Selected area" } : placeFromAddress(d.address);

async function requireWorker(req: Request) {
  const user = await requireUser(req);
  const profile = await getProfile(user.uid);
  if (profile?.role !== "worker") throw new HttpError(403, "Workers only");
  return { user, profile };
}

/**
 * Open "find me a worker" requests (Home solutions) for this worker's skills, inside their work area.
 * Until the ₹50 is paid only the trade, area and time are shown.
 */
export async function GET(req: Request) {
  try {
    const { user, profile } = await requireWorker(req);
    const skills = profile.skills ?? [];
    const area = profile.workArea;
    const locked = !isSubscriptionActive(profile.subscription);
    if (!skills.length || !area || !isValidPoint(area.lat, area.lng)) return Response.json({ locked, items: [], needsProfile: true });

    const snap = await adminDb().collection("homeRequests").where("status", "==", "new").limit(400).get();
    const items: OpenRequest[] = snap.docs
      .map((doc) => ({ id: doc.id, d: doc.data() as DocumentData }))
      .filter(({ d }) => skills.includes(d.trade) && !d.assignedWorkerId && d.uid !== user.uid)
      .map(({ id, d }) => ({ id, d, at: whereOf(d) }))
      .filter((x): x is { id: string; d: DocumentData; at: GeoPoint } => x.at !== null)
      .map(({ id, d, at }) => ({ id, d, at, km: distanceKm(area, at) }))
      .filter((x) => x.km <= area.radiusKm + 1)
      .sort((a, b) => (millis(b.d.createdAt) ?? 0) - (millis(a.d.createdAt) ?? 0))
      .slice(0, 100)
      .map(({ id, d, at, km }) => {
        const base: OpenRequest = {
          id,
          trade: d.trade,
          tradeTitle: d.tradeTitle,
          areaLabel: at.label || "Near you",
          distanceKm: Math.round(km * 10) / 10,
          createdAt: millis(d.createdAt),
          when: d.when,
        };
        if (locked) return base;
        return { ...base, customerName: clip(d.name, 80).split(/\s+/)[0] || "Customer", problem: clip(d.problem, 2000), photos: Array.isArray(d.photos) ? d.photos.slice(0, 4) : [] };
      });
    return Response.json({ locked, items });
  } catch (e) {
    return errorResponse(e);
  }
}

/** { id } — the worker takes an open request: it becomes their accepted booking (customer's phone unlocked). */
export async function POST(req: Request) {
  try {
    const { user, profile } = await requireWorker(req);
    if (!isSubscriptionActive(profile.subscription)) throw new HttpError(402, "Pay ₹50 to unlock your dashboard and take jobs");
    const body = await req.json().catch(() => ({}));
    const id = clip(body.id, 128);
    if (!id) throw new HttpError(400, "Choose a request");

    const db = adminDb();
    const reqRef = db.collection("homeRequests").doc(id);
    const bookingRef = db.collection("bookings").doc();
    const workerName = String(profile.name || "Worker");
    const charge = rupees(profile.visitCharge);

    const r = await db.runTransaction(async (tx) => {
      const snap = await tx.get(reqRef);
      if (!snap.exists) throw new HttpError(404, "Request not found");
      const r = snap.data()!;
      if (r.status !== "new" || r.assignedWorkerId) throw new HttpError(409, "Another worker has already taken this job");
      if (!(profile.skills ?? []).includes(r.trade)) throw new HttpError(403, "This job is not one of your skills");
      const today = todayYmd();
      const loc = whereOf(r);
      tx.set(bookingRef, {
        trade: r.trade,
        tradeTitle: r.tradeTitle,
        workerId: user.uid,
        workerName,
        customerId: r.uid || "",
        customerName: r.name || "Customer",
        customerPhone: r.phone || "",
        area: loc ? { lat: loc.lat, lng: loc.lng, label: loc.label || "Selected area" } : null,
        address: r.address || "",
        problem: r.problem || "",
        suggestions: "",
        preferredDate: r.when === "Today" ? today : r.when === "Tomorrow" ? addDays(today, 1) : "",
        timeSlot: timeSlots[timeSlots.length - 1],
        photos: Array.isArray(r.photos) ? r.photos : [],
        amount: charge,
        amountFixed: charge !== null,
        status: "accepted" as BookingStatus,
        source: "home-request",
        ...postOrigin(req, "pwa"),
        homeRequestId: id,
        createdAt: r.createdAt ?? FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      tx.update(reqRef, { status: "assigned", assignedWorkerId: user.uid, assignedWorkerName: workerName, bookingId: bookingRef.id, updatedAt: FieldValue.serverTimestamp() });
      return r;
    });

    await notifyCompany(`Job taken: ${r.tradeTitle} — ${workerName} took ${r.name}'s request`, {
      Service: r.tradeTitle,
      Worker: `${workerName} (${profile.phone || "—"})`,
      Customer: `${r.name} (${r.phone})`,
      Address: r.address,
      Problem: r.problem,
    }, [], "/pwa-admin");
    return Response.json({ ok: true, bookingId: bookingRef.id });
  } catch (e) {
    return errorResponse(e);
  }
}
