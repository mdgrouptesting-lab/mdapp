import { adminDb } from "@/lib/firebase-admin";
import { daysUntil, type AvailabilityEstimate } from "@/lib/availability";
import { errorResponse, HttpError } from "@/lib/server-auth";
import { isValidPoint, tradeBySlug } from "@/lib/trades";
import { matchWorkers, nextFreeFor } from "@/lib/workerSchedule";

export const dynamic = "force-dynamic";

/**
 * Rough availability for a customer: how many workers of this trade cover the area and
 * when the earliest one is free (from working days, hours, calendar days off and open bookings).
 * GET ?trade=plumber&lat=..&lng=..[&worker=<uid>]   — counts only, no personal details.
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const trade = tradeBySlug(url.searchParams.get("trade") || "");
    if (!trade) throw new HttpError(400, "Unknown service");
    const lat = Number(url.searchParams.get("lat"));
    const lng = Number(url.searchParams.get("lng"));
    const from = isValidPoint(lat, lng) ? { lat, lng } : null;
    const workerId = url.searchParams.get("worker") || "";
    const db = adminDb();

    const matched = await matchWorkers(db, trade.slug, from);
    const list = matched.map((w) => ({ uid: w.uid, availability: w.data.availability }));
    let single: { name: string; uid: string } | null = null;
    if (workerId && !matched.some((w) => w.uid === workerId)) {
      const snap = await db.collection("users").doc(workerId).get();
      if (snap.exists && snap.data()?.role === "worker") {
        list.push({ uid: snap.id, availability: snap.data()!.availability });
        single = { uid: snap.id, name: String(snap.data()!.name || "Worker") };
      }
    } else if (workerId) {
      const w = matched.find((m) => m.uid === workerId)!;
      single = { uid: w.uid, name: String(w.data.name || "Worker") };
    }

    const { today, next } = await nextFreeFor(db, list);
    const dates = matched.map((w) => next.get(w.uid) ?? null);
    const free = dates.filter((d): d is string => Boolean(d)).sort();
    const body: AvailabilityEstimate = {
      today,
      trade: trade.slug,
      total: matched.length,
      freeToday: free.filter((d) => daysUntil(d, today) <= 0).length,
      freeSoon: free.filter((d) => daysUntil(d, today) <= 2).length,
      next: free[0] ?? null,
      worker: single ? { name: single.name, nextFree: next.get(single.uid) ?? null } : null,
    };
    return Response.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
