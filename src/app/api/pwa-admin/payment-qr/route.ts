import { FieldValue } from "firebase-admin/firestore";
import { paymentMode } from "@/lib/config";
import { paymentQr, paymentQrRef } from "@/lib/payments";
import { errorResponse, HttpError, plain, requirePwaAdmin } from "@/lib/server-auth";
import { isUpiId } from "@/lib/upi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The QR code every payment in the app uses, with a ₹1 example the admin can scan to check it. */
export async function GET(req: Request) {
  try {
    await requirePwaAdmin(req);
    const [saved, example] = await Promise.all([paymentQrRef().get(), paymentQr(1, "QR check")]);
    const s = (plain(saved.data() ?? {}) ?? {}) as { updatedAt?: number; updatedBy?: string };
    return Response.json({ ...example, updatedAt: s.updatedAt ?? null, updatedBy: s.updatedBy ?? "", test: paymentMode === "demo" });
  } catch (e) {
    return errorResponse(e);
  }
}

/** { upiId, payeeName } */
export async function PUT(req: Request) {
  try {
    const admin = await requirePwaAdmin(req);
    const body = await req.json().catch(() => ({}));
    const upiId = String(body.upiId ?? "").trim();
    const payeeName = String(body.payeeName ?? "").trim().slice(0, 60) || "MD Group";
    if (!isUpiId(upiId)) throw new HttpError(400, "Enter a valid UPI ID, for example mdgroup@sbi");
    await paymentQrRef().set({ upiId, payeeName, updatedAt: FieldValue.serverTimestamp(), updatedBy: admin.email });
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
