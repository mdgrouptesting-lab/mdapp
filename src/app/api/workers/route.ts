import type { DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { describeWeek, normalizeAvailability } from "@/lib/availability";
import { errorResponse, HttpError } from "@/lib/server-auth";
import { distanceKm, isValidPoint, tradeBySlug, type PublicWorker } from "@/lib/trades";
import { matchWorkers, nextFreeFor } from "@/lib/workerSchedule";

export const dynamic = "force-dynamic";

function toPublic(uid: string, d: DocumentData, from: { lat: number; lng: number } | null, nextFree: string | null): PublicWorker {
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
    week: describeWeek(normalizeAvailability(d.availability)),
    nextFree,
  };
}

/**
 * Workers for the web app's Home Solutions.
 * - ?trade=plumber&lat=..&lng=..  → workers with that skill whose work area (centre + radius) covers the point
 * - ?id=<uid>                     → one worker's public card
 * Each card says when the worker is next free (from their working days, hours, calendar and bookings).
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
      const { today, next } = await nextFreeFor(db, [{ uid: snap.id, availability: snap.data()!.availability }]);
      return Response.json({ today, worker: toPublic(snap.id, snap.data()!, null, next.get(snap.id) ?? null) });
    }

    const trade = tradeBySlug(url.searchParams.get("trade") || "");
    if (!trade) throw new HttpError(400, "Unknown service");
    const lat = Number(url.searchParams.get("lat"));
    const lng = Number(url.searchParams.get("lng"));
    const from = isValidPoint(lat, lng) ? { lat, lng } : null;

    const matched = await matchWorkers(db, trade.slug, from);
    const { today, next } = await nextFreeFor(
      db,
      matched.map((w) => ({ uid: w.uid, availability: w.data.availability })),
    );
    const workers = matched
      .map((w) => toPublic(w.uid, w.data, from, next.get(w.uid) ?? null))
      .sort((a, b) => Number(b.verified) - Number(a.verified) || (a.distanceKm ?? 0) - (b.distanceKm ?? 0));

    return Response.json({ today, workers });
  } catch (e) {
    return errorResponse(e);
  }
}
