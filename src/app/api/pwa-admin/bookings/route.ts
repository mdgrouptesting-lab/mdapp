import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, HttpError, plain, requirePwaAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "accepted", "declined", "completed", "cancelled"];

/** Customer → worker bookings, newest first. */
export async function GET(req: Request) {
  try {
    await requirePwaAdmin(req);
    const snap = await adminDb().collection("bookings").orderBy("createdAt", "desc").limit(300).get();
    return Response.json({ items: snap.docs.map((d) => ({ ...(plain(d.data()) as object), id: d.id, paid: d.data().paymentStatus === "paid" })) });
  } catch (e) {
    return errorResponse(e);
  }
}

/** { id, status } */
export async function PATCH(req: Request) {
  try {
    const admin = await requirePwaAdmin(req);
    const { id, status } = await req.json().catch(() => ({}));
    if (!id || !STATUSES.includes(status)) throw new HttpError(400, "Choose a booking and a status");
    const ref = adminDb().collection("bookings").doc(String(id));
    if (!(await ref.get()).exists) throw new HttpError(404, "Booking not found");
    await ref.update({ status, updatedAt: FieldValue.serverTimestamp(), updatedBy: admin.email });
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
