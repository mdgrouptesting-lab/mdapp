import "server-only";
import type { Firestore, Timestamp } from "firebase-admin/firestore";
import { nextFreeDay, normalizeAvailability, todayYmd, type OpenJob } from "@/lib/availability";
import { distanceKm, isValidPoint } from "@/lib/trades";

const OPEN = ["pending", "accepted"];

/** Open (pending / accepted) bookings per worker. */
export async function openJobsFor(db: Firestore, workerIds: string[]) {
  const jobs = new Map<string, OpenJob[]>();
  const ids = [...new Set(workerIds)].slice(0, 300);
  for (let i = 0; i < ids.length; i += 30) {
    const snap = await db.collection("bookings").where("workerId", "in", ids.slice(i, i + 30)).limit(1500).get();
    for (const doc of snap.docs) {
      const b = doc.data();
      if (!OPEN.includes(b.status)) continue;
      const list = jobs.get(b.workerId) ?? [];
      list.push({ trade: b.trade, preferredDate: b.preferredDate, createdAt: (b.createdAt as Timestamp | undefined)?.toMillis?.() ?? null });
      jobs.set(b.workerId, list);
    }
  }
  return jobs;
}

/** Next free date for each worker, from their weekly hours, calendar and open bookings. */
export async function nextFreeFor(db: Firestore, workers: { uid: string; availability?: unknown }[]) {
  const today = todayYmd();
  const out = new Map<string, string | null>();
  if (!workers.length) return { today, next: out };
  const jobs = await openJobsFor(
    db,
    workers.map((w) => w.uid),
  ).catch(() => new Map<string, OpenJob[]>());
  for (const w of workers) out.set(w.uid, nextFreeDay(normalizeAvailability(w.availability), jobs.get(w.uid) ?? [], today));
  return { today, next: out };
}

/** Registered workers with this skill whose work area (centre + radius) covers the point. */
export async function matchWorkers(db: Firestore, trade: string, from: { lat: number; lng: number } | null) {
  const snap = await db.collection("users").where("skills", "array-contains", trade).limit(500).get();
  return snap.docs
    .filter((doc) => doc.data().role === "worker")
    .map((doc) => {
      const d = doc.data();
      const area = d.workArea as { lat: number; lng: number; radiusKm: number } | undefined;
      const km = from && area && isValidPoint(area.lat, area.lng) ? distanceKm(from, area) : null;
      return { uid: doc.id, data: d, km };
    })
    // inside the worker's chosen working distance (small margin for town-centre picks)
    .filter((w) => !from || (w.km !== null && w.km <= (Number(w.data.workArea?.radiusKm) || 0) + 1));
}
