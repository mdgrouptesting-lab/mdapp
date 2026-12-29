import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { paymentMode, pricing } from "@/lib/config";
import { adminDb } from "@/lib/firebase-admin";
import { postOrigin } from "@/lib/origin";
import { payBookingTest } from "@/lib/payments";
import { errorResponse, HttpError, requireUser } from "@/lib/server-auth";

export const runtime = "nodejs";

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

/**
 * TEMPORARY test payment, sent by the "Pass" button under the QR code. Nothing is charged or checked.
 * { bookingId, amount } pays a finished booking; an empty body activates the signed-in user's membership.
 * Only works while paymentMode is "demo" in lib/config.ts — set it to "razorpay" to switch it off.
 */
export async function POST(req: Request) {
  try {
    if (paymentMode !== "demo") throw new HttpError(403, "Test payments are switched off");
    const decoded = await requireUser(req);
    const body = await req.json().catch(() => ({}));
    if (body.bookingId) return Response.json(await payBookingTest(req, decoded.uid, String(body.bookingId).slice(0, 128), body.amount));
    const db = adminDb();
    const userRef = db.collection("users").doc(decoded.uid);
    const snap = await userRef.get();
    if (!snap.exists) throw new HttpError(404, "Profile not found");
    const user = snap.data()!;
    const plan: "client" | "worker" = user.role === "worker" ? "worker" : "client";

    let expiresAt: Timestamp | null = null;
    if (plan === "worker") {
      const current = user.subscription?.expiresAt as Timestamp | null | undefined;
      const base = current && current.toMillis() > Date.now() ? current.toMillis() : Date.now();
      expiresAt = Timestamp.fromMillis(base + YEAR_MS);
    }
    const paymentId = `pay_test_${Date.now().toString(36)}${decoded.uid.slice(0, 4)}`;
    await userRef.update({
      subscription: { status: "active", plan, paidAt: FieldValue.serverTimestamp(), expiresAt },
      updatedAt: FieldValue.serverTimestamp(),
    });
    await db.collection("payments").doc(paymentId).set({
      uid: decoded.uid,
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      plan,
      amount: pricing[plan].amount,
      orderId: "test",
      paymentId,
      status: "demo",
      ...postOrigin(req, "pwa"),
      createdAt: FieldValue.serverTimestamp(),
    });
    return Response.json({ ok: true, paymentId, amount: pricing[plan].amount });
  } catch (e) {
    return errorResponse(e);
  }
}
