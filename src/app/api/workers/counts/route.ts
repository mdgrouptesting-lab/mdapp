import { adminDb } from "@/lib/firebase-admin";
import { daysUntil } from "@/lib/availability";
import { errorResponse, HttpError } from "@/lib/server-auth";
import { distanceKm, isValidPoint, trades, type TradeCounts } from "@/lib/trades";
import { nextFreeFor } from "@/lib/workerSchedule";

export const dynamic = "force-dynamic";

/**
 * Home solutions: how many workers of each trade work around a point, and how many are free soon.
 * GET ?lat=..&lng=..  — counts only, no personal details.
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const lat = Number(url.searchParams.get("lat"));
    const lng = Number(url.searchParams.get("lng"));
    if (!isValidPoint(lat, lng)) throw new HttpError(400, "Choose your area first");
    const from = { lat, lng };
    const db = adminDb();

    const snap = await db.collection("users").where("role", "==", "worker").limit(1000).get();
    const near = snap.docs
      .map((doc) => ({ uid: doc.id, d: doc.data() }))
      .filter(({ d }) => {
        const a = d.workArea;
        return Array.isArray(d.skills) && d.skills.length > 0 && a && isValidPoint(a.lat, a.lng) && distanceKm(from, a) <= (Number(a.radiusKm) || 0) + 1;
      });

    const { today, next } = await nextFreeFor(
      db,
      near.map(({ uid, d }) => ({ uid, availability: d.availability })),
    );
    const counts: TradeCounts["counts"] = Object.fromEntries(trades.map((t) => [t.slug, { total: 0, free: 0 }]));
    let free = 0;
    const combos = new Map<string, { skills: string[]; free: boolean; n: number }>();
    for (const { uid, d } of near) {
      const day = next.get(uid);
      const soon = Boolean(day && daysUntil(day, today) <= 2);
      if (soon) free++;
      const skills = [...new Set<string>(d.skills)].filter((s) => counts[s]).sort();
      const key = `${skills.join(",")}|${soon ? 1 : 0}`;
      const combo = combos.get(key) ?? { skills, free: soon, n: 0 };
      combo.n++;
      combos.set(key, combo);
      for (const s of new Set<string>(d.skills)) {
        const c = counts[s];
        if (!c) continue;
        c.total++;
        if (soon) c.free++;
      }
    }
    const body: TradeCounts = { today, total: near.length, free, counts, combos: [...combos.values()] };
    return Response.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
