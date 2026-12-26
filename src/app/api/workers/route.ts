import type { DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, HttpError } from "@/lib/server-auth";
import { distanceKm, isValidPoint, tradeBySlug, type PublicWorker } from "@/lib/trades";

export const dynamic = "force-dynamic";

function toPublic(uid: string, d: DocumentData, from: { lat: number; lng: number } | null): PublicWorker {
  const area = d.workArea as { lat: number; lng: number; label: string; radiusKm: number } | undefined;
  return {
    uid,
    name: String(d.name || "Worker"),
    skills: Array.isArray(d.skills) ? d.skills : [],
    experience: String(d.experience || ""),
    about: String(d.about || ""),
    visitCharge: typeof d.visitCharge === "number" ? d.visitCharge : null,
    areaLabel: area?.label || String(d.city || ""),
    radiusKm: area?.radiusKm || 0,
    distanceKm: from && area ? Math.round(distanceKm(from, area) * 10) / 10 : null,
    verified: d.verification?.status === "verified",
  };
}

/**
 * Workers for the web app's Home Solutions.
 * - ?trade=plumber&lat=..&lng=..  → workers with that skill whose work area (centre + radius) covers the point
 * - ?id=<uid>                     → one worker's public card
 * Never returns phone, email or exact location.
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const db = adminDb();

    const id = url.searchParams.get("id");
    if (id) {
      const snap = await db.collection("users").doc(id).get();
      if (!snap.exists || snap.data()?.role !== "worker") throw new HttpError(404, "Worker not found");
      return Response.json({ worker: toPublic(snap.id, snap.data()!, null) });
    }

    const trade = tradeBySlug(url.searchParams.get("trade") || "");
    if (!trade) throw new HttpError(400, "Unknown service");
    const lat = Number(url.searchParams.get("lat"));
    const lng = Number(url.searchParams.get("lng"));
    const from = isValidPoint(lat, lng) ? { lat, lng } : null;

    const snap = await db.collection("users").where("skills", "array-contains", trade.slug).limit(500).get();
    const workers = snap.docs
      .filter((doc) => doc.data().role === "worker")
      .map((doc) => toPublic(doc.id, doc.data(), from))
      // inside the worker's chosen working distance (small margin for town-centre picks)
      .filter((w) => !from || (w.distanceKm !== null && w.distanceKm <= w.radiusKm + 1))
      .sort((a, b) => Number(b.verified) - Number(a.verified) || (a.distanceKm ?? 0) - (b.distanceKm ?? 0));

    return Response.json({ workers });
  } catch (e) {
    return errorResponse(e);
  }
}
