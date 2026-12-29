import { paymentMode } from "@/lib/config";
import { paymentDue, paymentQr } from "@/lib/payments";
import { errorResponse, requireUser } from "@/lib/server-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET ?bookingId=… → the QR code to pay that booking; without it, the user's own membership. */
export async function GET(req: Request) {
  try {
    const user = await requireUser(req);
    const { note, ...due } = await paymentDue(user.uid, (new URL(req.url).searchParams.get("bookingId") || "").slice(0, 128));
    return Response.json({ ...due, ...(await paymentQr(due.amount, note)), test: paymentMode === "demo" });
  } catch (e) {
    return errorResponse(e);
  }
}
