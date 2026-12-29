import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, getProfile, HttpError, plain, requirePwaAdmin } from "@/lib/server-auth";
import { isSubscriptionActive } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUSES = ["new", "contacted", "assigned", "in_progress", "work_submitted", "completed", "cancelled"];

/** Problems reported by members inside the PWA, newest first. */
export async function GET(req: Request) {
  try {
    await requirePwaAdmin(req);
    const snap = await adminDb().collection("serviceRequests").where("source", "==", "pwa").limit(500).get();
    const items = snap.docs.map((d) => ({ ...(plain(d.data()) as { createdAt?: number }), id: d.id })).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return Response.json({ items });
  } catch (e) {
    return errorResponse(e);
  }
}

/** { id, status?, adminNote?, workerId? } — an empty workerId removes the worker. */
export async function PATCH(req: Request) {
  try {
    await requirePwaAdmin(req);
    const body = await req.json().catch(() => ({}));
    const ref = adminDb().collection("serviceRequests").doc(String(body.id || "-"));
    const current = (await ref.get()).data();
    if (current?.source !== "pwa") throw new HttpError(404, "Report not found");
    const patch: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) throw new HttpError(400, "Unknown status");
      patch.status = body.status;
    }
    if (body.adminNote !== undefined) patch.adminNote = String(body.adminNote).slice(0, 1000);
    if (body.workerId) {
      const w = await getProfile(String(body.workerId));
      if (w?.role !== "worker" || w.source !== "pwa" || w.verification?.status !== "verified" || !isSubscriptionActive(w.subscription)) throw new HttpError(400, "Choose a verified app worker with an active membership");
      Object.assign(patch, { assignedWorkerId: String(body.workerId), assignedWorkerName: `${w.name} (${w.workType || "worker"})`, status: "assigned" });
    } else if (body.workerId === "") {
      Object.assign(patch, { assignedWorkerId: null, assignedWorkerName: null, status: current.status === "assigned" ? "contacted" : current.status });
    }
    await ref.update(patch);
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
