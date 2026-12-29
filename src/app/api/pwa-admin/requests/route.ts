import { FieldValue, type Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, HttpError, requirePwaAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

const STATUSES = ["new", "contacted", "assigned", "completed", "cancelled"] as const;

/** Home-solution requests from the web app, newest first. */
export async function GET(req: Request) {
  try {
    await requirePwaAdmin(req);
    const snap = await adminDb().collection("homeRequests").orderBy("createdAt", "desc").limit(300).get();
    const items = snap.docs.map((d) => {
      const data = d.data();
      return { id: d.id, ...data, createdAt: (data.createdAt as Timestamp | undefined)?.toMillis?.() ?? null, updatedAt: (data.updatedAt as Timestamp | undefined)?.toMillis?.() ?? null };
    });
    return Response.json({ items });
  } catch (e) {
    return errorResponse(e);
  }
}

/** Update status / admin note: { id, status?, adminNote? } */
export async function PATCH(req: Request) {
  try {
    const admin = await requirePwaAdmin(req);
    const body = await req.json().catch(() => ({}));
    const id = String(body.id || "");
    if (!id) throw new HttpError(400, "Missing request id");
    const patch: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp(), updatedBy: admin.email || admin.uid };
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) throw new HttpError(400, "Unknown status");
      patch.status = body.status;
    }
    if (body.adminNote !== undefined) patch.adminNote = String(body.adminNote).slice(0, 1000);
    const ref = adminDb().collection("homeRequests").doc(id);
    if (!(await ref.get()).exists) throw new HttpError(404, "Request not found");
    await ref.update(patch);
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
