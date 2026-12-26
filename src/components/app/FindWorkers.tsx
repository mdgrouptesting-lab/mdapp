"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { BadgeCheck, Briefcase, CalendarCheck, CalendarPlus, Clock, IndianRupee, MapPin, Navigation, SearchX, Send } from "lucide-react";
import { dayLabel } from "@/lib/availability";
import { TradeBadge, TradeTileArt } from "@/components/trades/TradeArt";
import { tradeBySlug, trades, type GeoPoint, type PublicWorker, type Trade } from "@/lib/trades";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/Spinner";

const MapPicker = dynamic(() => import("@/components/trades/MapPicker").then((m) => m.MapPicker), {
  ssr: false,
  loading: () => <div className="h-56 animate-pulse rounded-2xl bg-navy-100" />,
});

const AREA_KEY = "md-home-area";

function loadArea(): GeoPoint | null {
  try {
    const v = JSON.parse(window.localStorage?.getItem(AREA_KEY) || "null");
    return v && typeof v.lat === "number" && typeof v.lng === "number" ? v : null;
  } catch {
    return null;
  }
}
function saveArea(p: GeoPoint) {
  try {
    window.localStorage?.setItem(AREA_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}

export const bookHref = (w: { uid: string }, trade: Trade, area: GeoPoint | null) => {
  const q = new URLSearchParams({ worker: w.uid, trade: trade.slug });
  if (area) {
    q.set("lat", String(area.lat));
    q.set("lng", String(area.lng));
    q.set("area", area.label);
  }
  return `/home/book?${q}`;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

function WorkerCard({ w, trade, area, today }: { w: PublicWorker; trade: Trade; area: GeoPoint | null; today?: string }) {
  const others = w.skills.filter((s) => s !== trade.slug).map(tradeBySlug).filter((t): t is Trade => Boolean(t));
  return (
    <li className="overflow-hidden rounded-3xl bg-white shadow-[0_1px_3px_rgba(13,27,56,.12)]">
      <div className="flex gap-4 p-4">
        <span className={cn("relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-xl font-bold text-white shadow-md", trade.tile)}>
          {initials(w.name) || "W"}
          {w.verified && (
            <span className="absolute -bottom-1.5 -right-1.5 grid h-6 w-6 place-items-center rounded-full bg-white text-emerald-500 shadow">
              <BadgeCheck className="h-5 w-5" />
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-base font-semibold text-navy-900">{w.name}</p>
          <p className="text-sm text-navy-500">
            {trade.title}
            {w.verified && <span className="ml-1.5 font-semibold text-emerald-600">· Verified</span>}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-navy-600">
            {w.experience && (
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-brand-500" /> {w.experience}
              </span>
            )}
            {w.distanceKm !== null && (
              <span className="inline-flex items-center gap-1">
                <Navigation className="h-3.5 w-3.5 text-brand-500" /> {w.distanceKm < 1 ? "Under 1 km" : `${w.distanceKm} km`} away
              </span>
            )}
            {w.areaLabel && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-brand-500" /> {w.areaLabel}
                {w.radiusKm ? ` · ${w.radiusKm} km` : ""}
              </span>
            )}
            {w.week && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-brand-500" /> {w.week}
              </span>
            )}
          </div>
          {w.nextFree !== undefined && (
            <p
              className={cn(
                "mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
                !w.nextFree ? "bg-amber-50 text-amber-700" : dayLabel(w.nextFree, today) === "Today" ? "bg-emerald-50 text-emerald-700" : "bg-sky-50 text-sky-700",
              )}
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              {!w.nextFree ? "Fully booked right now" : dayLabel(w.nextFree, today) === "Today" ? "Free today" : `Next free: ${dayLabel(w.nextFree, today)}`}
            </p>
          )}
        </div>
      </div>
      {w.about && <p className="line-clamp-2 px-4 text-sm text-navy-600">{w.about}</p>}
      {others.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pt-3">
          {others.map((t) => (
            <span key={t.slug} className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 py-0.5 pl-0.5 pr-2.5 text-[11px] font-semibold text-navy-700">
              <TradeBadge trade={t} className="h-5 w-5" /> {t.title}
            </span>
          ))}
        </div>
      )}
      <div className="mt-4 flex items-center gap-3 border-t border-navy-50 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-navy-400">Starting charge</p>
          <p className="flex items-center text-lg font-bold text-navy-900">
            {w.visitCharge ? (
              <>
                <IndianRupee className="h-4 w-4" />
                {w.visitCharge}
              </>
            ) : (
              <span className="text-sm font-semibold text-navy-600">On inspection</span>
            )}
          </p>
        </div>
        <Link href={bookHref(w, trade, area)} data-ripple className="btn-primary px-5">
          <CalendarPlus className="h-4 w-4" /> Book
        </Link>
      </div>
    </li>
  );
}

/** Web app: choose your area, then see workers for this trade who work there. */
export function FindWorkers({ trade }: { trade: Trade }) {
  const [area, setArea] = useState<GeoPoint | null>(null);
  const [workers, setWorkers] = useState<PublicWorker[] | null>(null);
  const [today, setToday] = useState<string | undefined>();
  const [error, setError] = useState("");

  useEffect(() => setArea(loadArea()), []);

  useEffect(() => {
    if (!area) return;
    let alive = true;
    setWorkers(null);
    setError("");
    fetch(`/api/workers?trade=${trade.slug}&lat=${area.lat}&lng=${area.lng}`)
      .then((r) => r.json().then((d) => (r.ok ? d : Promise.reject(new Error(d.error || "Could not load workers")))))
      .then((d: { workers: PublicWorker[]; today?: string }) => {
        if (!alive) return;
        setToday(d.today);
        setWorkers(d.workers);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "Could not load workers");
        setWorkers([]);
      });
    return () => {
      alive = false;
    };
  }, [area, trade.slug]);

  const pick = (p: GeoPoint) => {
    setArea(p);
    saveArea(p);
  };

  return (
    <div className="pb-8">
      <div className="relative isolate overflow-hidden rounded-b-[32px] px-5 pb-6 pt-5 text-white">
        <TradeTileArt trade={trade} index={Math.max(0, trades.findIndex((t) => t.slug === trade.slug))} />
        <div className="relative mt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Find a worker near you</p>
          <h1 className="mt-1 text-2xl font-bold leading-tight">{trade.title}</h1>
          <p className="mt-1 text-sm text-white/85">{trade.short}</p>
        </div>
      </div>

      <section className="mx-4 mt-5 rounded-3xl bg-white p-4 shadow-[0_1px_3px_rgba(13,27,56,.12)]">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy-900">
          <MapPin className="h-4 w-4 text-brand-500" /> {area ? `Your area: ${area.label}` : "Where do you need the work done?"}
        </p>
        <MapPicker value={area} onChange={pick} />
      </section>

      <section className="px-4 pt-6">
        {!area ? (
          <p className="px-2 py-6 text-center text-sm text-navy-500">Choose your town, use your location, or tap the map to see workers near you.</p>
        ) : workers === null ? (
          <div className="grid place-items-center py-12">
            <Spinner />
          </div>
        ) : (
          <>
            <h2 className="mb-3 flex items-end justify-between text-lg font-semibold text-navy-900">
              {workers.length ? `${workers.length} ${workers.length === 1 ? "worker" : "workers"} near ${area.label}` : "No workers here yet"}
            </h2>
            {error && <p className="mb-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
            {workers.length > 0 ? (
              <ul className="space-y-3">
                {workers.map((w) => (
                  <WorkerCard key={w.uid} w={w} trade={trade} area={area} today={today} />
                ))}
              </ul>
            ) : (
              <div className="rounded-3xl border-2 border-dashed border-navy-200 bg-white px-6 py-8 text-center">
                <SearchX className="mx-auto h-10 w-10 text-navy-300" />
                <p className="mt-3 font-semibold text-navy-900">No {trade.title.toLowerCase()} has registered for {area.label} yet</p>
                <p className="mt-1 text-sm text-navy-500">Try a nearby town — or send your request and MD Group will find someone for you.</p>
              </div>
            )}
            <Link href={`/home/request?trade=${trade.slug}`} data-ripple className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-navy-900 px-4 py-3.5 text-sm font-semibold text-white">
              <Send className="h-4 w-4" /> Let MD Group find a {trade.title.toLowerCase()} for me
            </Link>
          </>
        )}
      </section>
    </div>
  );
}
