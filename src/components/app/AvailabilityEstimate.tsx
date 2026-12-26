"use client";

import { useEffect, useState } from "react";
import { CalendarClock, Hourglass, Users } from "lucide-react";
import { dayLabel, jobHoursFor, type AvailabilityEstimate as Estimate } from "@/lib/availability";
import type { GeoPoint, Trade } from "@/lib/trades";
import { cn } from "@/lib/utils";

const AREA_KEY = "md-home-area";

/** the area the customer last picked on the "find a worker" screen */
export function savedArea(): GeoPoint | null {
  try {
    const v = JSON.parse(window.localStorage?.getItem(AREA_KEY) || "null");
    return v && typeof v.lat === "number" && typeof v.lng === "number" ? v : null;
  } catch {
    return null;
  }
}

const jobTime = (trade: string) => {
  const h = jobHoursFor(trade);
  return h >= 8 ? "1 day +" : `~${h} hrs`;
};

/**
 * After a request: roughly how many workers are free near the customer and the
 * earliest expected visit — from workers' days, hours, days off and current bookings.
 */
export function AvailabilityEstimate({ trade, area, workerId, className }: { trade: Trade; area: GeoPoint | null; workerId?: string; className?: string }) {
  const [est, setEst] = useState<Estimate | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    const q = new URLSearchParams({ trade: trade.slug });
    if (area) {
      q.set("lat", String(area.lat));
      q.set("lng", String(area.lng));
    }
    if (workerId) q.set("worker", workerId);
    fetch(`/api/availability?${q}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d: Estimate) => alive && setEst(d))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [trade.slug, area, workerId]);

  if (failed) return null;
  const where = area?.label ? ` near ${area.label}` : "";

  return (
    <section className={cn("rounded-3xl bg-white p-5 text-left shadow-[0_1px_3px_rgba(13,27,56,.12)]", className)}>
      <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">Availability{where}</p>
      {!est ? (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-navy-50" />
          ))}
        </div>
      ) : (
        <>
          {est.worker && (
            <p className="mt-2 text-sm text-navy-700">
              <b>{est.worker.name}</b> is next free: <b>{est.worker.nextFree ? dayLabel(est.worker.nextFree, est.today) : "after the current bookings"}</b>
            </p>
          )}
          {est.total === 0 ? (
            <p className="mt-2 text-sm text-navy-600">
              No {trade.title.toLowerCase()} has registered{where} yet. MD Group will arrange one for you — usually within <b>1–2 days</b>.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-emerald-50 px-2 py-3">
                <Users className="mx-auto h-5 w-5 text-emerald-600" />
                <p className="mt-1 text-xl font-extrabold text-navy-900">{est.freeSoon || est.total}</p>
                <p className="text-[11px] font-medium leading-tight text-navy-500">{est.freeSoon ? "available soon" : "registered nearby"}</p>
              </div>
              <div className="rounded-2xl bg-sky-50 px-2 py-3">
                <CalendarClock className="mx-auto h-5 w-5 text-sky-600" />
                <p className="mt-1 text-xl font-extrabold text-navy-900">{est.next ? dayLabel(est.next, est.today) : "Soon"}</p>
                <p className="text-[11px] font-medium leading-tight text-navy-500">earliest visit</p>
              </div>
              <div className="rounded-2xl bg-amber-50 px-2 py-3">
                <Hourglass className="mx-auto h-5 w-5 text-amber-600" />
                <p className="mt-1 text-xl font-extrabold text-navy-900">{jobTime(trade.slug)}</p>
                <p className="text-[11px] font-medium leading-tight text-navy-500">usual job time</p>
              </div>
            </div>
          )}
          {est.total > 0 && (
            <p className="mt-3 text-xs text-navy-400">
              Approx. — {est.total} {est.total === 1 ? "worker" : "workers"} for {trade.title.toLowerCase()}
              {where}, based on their working hours and current bookings.
            </p>
          )}
        </>
      )}
    </section>
  );
}
