import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, getProfile, HttpError, requireUser } from "@/lib/server-auth";
import { parseWorkerFields } from "@/lib/workerProfile";

export const runtime = "nodejs";

/** A worker updates their work profile: skills, experience, work area + radius, starting charge, about. */
export async function PATCH(req: Request) {
  try {
    const user = await requireUser(req);
    const profile = await getProfile(user.uid);
    if (profile?.role !== "worker") throw new HttpError(403, "Only workers can edit a work profile");
    const body = await req.json().catch(() => ({}));
    const fields = parseWorkerFields(body);
    if (Array.isArray(body.skills) && !fields.skills) throw new HttpError(400, "Select at least one skill");
    await adminDb().collection("users").doc(user.uid).update({ ...fields, updatedAt: FieldValue.serverTimestamp() });
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
