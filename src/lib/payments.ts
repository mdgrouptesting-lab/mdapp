import "server-only";
import { FieldValue, type DocumentData, type DocumentReference, type DocumentSnapshot } from "firebase-admin/firestore";
import QRCode from "qrcode";
import { paymentMode, pricing } from "./config";
import { adminDb } from "./firebase-admin";
import { postOrigin } from "./origin";
import { getProfile, HttpError } from "./server-auth";
import { upiLink } from "./upi";

/** Highest amount one booking can cost, in rupees. */
const MAX_AMOUNT = 100000;

/** A whole number of rupees, or null. */
export const rupees = (v: unknown) => {
  const n = Math.round(Number(v));
  return v !== null && v !== "" && Number.isFinite(n) && n > 0 && n <= MAX_AMOUNT ? n : null;
};

/**
 * What the customer pays for a booking: the amount saved when it was booked. Bookings from before
 * amounts were saved use the worker's own charge. null = the worker still has to enter it.
 */
export const bookingAmount = (b: DocumentData, workerCharge: unknown) => (b.amount === undefined ? rupees(workerCharge) : rupees(b.amount));

/* ----------------------------------------------------------- the QR code */

/** Where app payments go. Changed only in the app admin → Payments. */
export const paymentQrRef = () => adminDb().collection("appSettings").doc("paymentQr");

/** The QR code for one payment, with the amount inside. Until the app admin sets a UPI ID it is a harmless sample. */
export async function paymentQr(amount: number, note: string) {
  const s = (await paymentQrRef().get()).data();
  const upiId = String(s?.upiId || "");
  const payeeName = String(s?.payeeName || "MD Group");
  const text = upiId ? upiLink({ upiId, payeeName, amount, note }) : `MD Group sample QR code. Amount: Rs ${amount}. No money is charged.`;
  return { qr: await QRCode.toDataURL(text, { width: 560, margin: 1 }), upiId, payeeName, sample: !upiId };
}

/* ------------------------------------------------------- what is owed */

type Get = (ref: DocumentReference) => Promise<DocumentSnapshot>;

/** The unpaid, finished booking of this customer and its amount, or an error saying why it can't be paid. */
async function bookingDue(get: Get, uid: string, id: string) {
  const ref = adminDb().collection("bookings").doc(id);
  const b = (await get(ref)).data();
  if (!b || b.customerId !== uid) throw new HttpError(404, "Booking not found");
  if (b.paymentStatus === "paid") throw new HttpError(409, "This booking is already paid");
  if (b.status !== "completed") throw new HttpError(400, "You can pay once the worker marks the work as done");
  const worker = b.amount === undefined ? (await get(adminDb().collection("users").doc(b.workerId))).data() : null;
  const amount = bookingAmount(b, worker?.visitCharge);
  if (!amount) throw new HttpError(400, `${b.workerName} has not entered the amount yet`);
  return { ref, b, amount };
}

/** The payment this user is about to make: a finished booking, or their own membership. The server decides the amount. */
export async function paymentDue(uid: string, bookingId: string) {
  if (bookingId) {
    const { b, amount } = await bookingDue((r) => r.get(), uid, bookingId);
    return { amount, description: `${b.tradeTitle} · ${b.workerName}`, note: `${b.tradeTitle} booking ${bookingId.slice(0, 6)}` };
  }
  const profile = await getProfile(uid);
  if (!profile) throw new HttpError(404, "Profile not found");
  const plan = pricing[profile.role === "worker" ? "worker" : "client"];
  return { amount: plan.amount, description: plan.label, note: plan.label };
}

/** TEMPORARY (paymentMode "demo"): marks a finished booking as paid without checking any money. */
export async function payBookingTest(req: Request, uid: string, bookingId: string, shownAmount: unknown) {
  if (paymentMode !== "demo") throw new HttpError(403, "Test payments are switched off");
  const customer = await getProfile(uid);
  const db = adminDb();
  const paymentId = `pay_test_${Date.now().toString(36)}${uid.slice(0, 4)}`;
  const amount = await db.runTransaction(async (tx) => {
    const { ref, b, amount } = await bookingDue((r) => tx.get(r), uid, bookingId);
    if (rupees(shownAmount) !== amount) throw new HttpError(409, "The amount has changed. Close this window and tap Pay again.");
    tx.update(ref, { amount, paymentStatus: "paid", paymentId, paymentTest: true, paidAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    tx.set(db.collection("payments").doc(paymentId), {
      uid,
      name: customer?.name || b.customerName || "",
      email: customer?.email || "",
      phone: customer?.phone || b.customerPhone || "",
      plan: "booking",
      bookingId,
      tradeTitle: b.tradeTitle,
      workerId: b.workerId,
      workerName: b.workerName,
      amount,
      orderId: "test",
      paymentId,
      status: "demo",
      ...postOrigin(req, "pwa"),
      createdAt: FieldValue.serverTimestamp(),
    });
    return amount;
  });
  return { ok: true, paymentId, amount };
}
