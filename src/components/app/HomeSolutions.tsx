"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowUpRight, MapPin, MessageCircle, Pencil, Phone, ShieldCheck, Sparkles, Timer, Users, X } from "lucide-react";
import { useSiteInfo } from "@/components/content/SiteContentProvider";
import { CompanyServices } from "@/components/app/CompanyServices";
import { TradeBadge, TradeTileArt } from "@/components/trades/TradeArt";
import { loadHomeArea, saveHomeArea } from "@/lib/homeArea";
import { trades, type GeoPoint, type TradeCounts } from "@/lib/trades";
import { cn } from "@/lib/utils";

const MapPicker = dynamic(() => import("@/components/trades/MapPicker").then((m) => m.MapPicker), {
  ssr: false,
  loading: () => <div className="h-56 animate-pulse rounded-2xl bg-navy-100" />,
});

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Workers per trade around the chosen area. */
function useTradeCounts(area: GeoPoint | null) {
  const [data, setData] = useState<TradeCounts | null>(null);
  useEffect(() => {
    if (!area) return;
    let alive = true;
    setData(null);
    fetch(`/api/workers/counts?lat=${area.lat}&lng=${area.lng}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d: TradeCounts) => alive && setData(d))
      .catch(() => alive && setData({ today: "", total: 0, free: 0, counts: {} }));
    return () => {
      alive = false;
    };
  }, [area]);
  return data;
}

/**
 * Web app: "Need help with home solutions".
 * 1. choose your area  2. see how many workers of each trade work there  3. filter by work, tap a trade to book.
 */
export function HomeSolutions() {
  const info = useSiteInfo();
  const [area, setArea] = useState<GeoPoint | null>(null);
  const [picking, setPicking] = useState(false);
  const [filter, setFilter] = useState<string[]>([]);
  const counts = useTradeCounts(area);

  useEffect(() => {
    const saved = loadHomeArea();
    setArea(saved);
    setPicking(!saved);
  }, []);

  const pick = (p: GeoPoint) => {
    setArea(p);
    saveHomeArea(p);
    setPicking(false);
  };
  const toggle = (slug: string) => setFilter((f) => (f.includes(slug) ? f.filter((x) => x !== slug) : [...f, slug]));
  const shown = filter.length ? trades.filter((t) => filter.includes(t.slug)) : trades;
  const c = (slug: string) => counts?.counts[slug] ?? { total: 0, free: 0 };
  // each worker counted once, even if they have several of the chosen skills
  const matching = (counts?.combos ?? []).filter((g) => g.skills.some((s) => filter.includes(s)));
  const picked = counts?.combos ? matching.reduce((n, g) => n + g.n, 0) : filter.reduce((n, s) => n + c(s).total, 0);
  const pickedFree = counts?.combos ? matching.filter((g) => g.free).reduce((n, g) => n + g.n, 0) : filter.reduce((n, s) => n + c(s).free, 0);

  return (
    <div className="pb-8">
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden rounded-b-[32px] bg-navy-950 px-5 pb-7 pt-4 text-white">
        <span aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-50" />
        <span aria-hidden="true" className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-500/35 blur-3xl" />
        <span aria-hidden="true" className="absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-sky-500/25 blur-3xl" />
        {/* house line drawing */}
        <svg aria-hidden="true" viewBox="0 0 120 100" className="absolute -right-2 bottom-3 h-28 w-32 text-white/15">
          <path d="M10 50 60 12l50 38M22 42v50h76V42" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          <path d="M50 92V64h20v28M30 56h12v12H30zM78 56h12v12H78z" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-200 ring-1 ring-white/15">
            <Sparkles className="h-3.5 w-3.5" /> Home solutions
          </span>
          <h1 className="mt-3 max-w-[16rem] text-[1.7rem] font-semibold leading-tight">What needs fixing at home?</h1>
          <p className="mt-1.5 max-w-[17rem] text-sm text-navy-200">Choose your area, see how many workers are near you and book one.</p>
          <div className="mt-5 flex gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 ring-1 ring-white/10">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> Verified workers
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 ring-1 ring-white/10">
              <Timer className="h-3.5 w-3.5 text-brand-300" /> Quick call back
            </span>
          </div>
        </div>
      </section>

      {/* ---------- 1. your area ---------- */}
      <section className="relative z-10 mx-4 -mt-4 rounded-3xl bg-white p-4 shadow-[0_6px_20px_-8px_rgba(13,27,56,.35)]">
        {area && !picking ? (
          <>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-700">
                <MapPin className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">Your area</p>
                <p className="truncate font-semibold text-navy-900">{area.label}</p>
              </div>
              <button type="button" onClick={() => setPicking(true)} className="btn-outline btn-sm">
                <Pencil className="h-3.5 w-3.5" /> Change
              </button>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-navy-50 px-4 py-3">
              <Users className="h-5 w-5 shrink-0 text-emerald-600" />
              {counts ? (
                <p className="text-sm text-navy-700">
                  <b className="text-navy-900">{plural(counts.total, "worker")}</b> work around {area.label}
                  {counts.free > 0 && (
                    <>
                      {" "}
                      · <b className="text-emerald-700">{counts.free} free soon</b>
                    </>
                  )}
                </p>
              ) : (
                <span className="h-4 w-48 animate-pulse rounded bg-navy-200" />
              )}
            </div>
          </>
        ) : (
          <>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-navy-900">Where do you need help?</p>
                <p className="text-sm text-navy-500">Choose your town or use your location to see workers near you.</p>
              </div>
              {area && (
                <button type="button" onClick={() => setPicking(false)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-navy-50" aria-label="Close">
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            <MapPicker value={area} onChange={pick} />
          </>
        )}
      </section>

      <CompanyServices />

      {/* ---------- 2. filter by work ---------- */}
      <section className="pt-5">
        <p className="px-4 text-sm font-semibold text-navy-900">Filter by work</p>
        <div className="mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
          <button
            type="button"
            onClick={() => setFilter([])}
            className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold", !filter.length ? "border-navy-900 bg-navy-900 text-white" : "border-navy-200 bg-white text-navy-700")}
          >
            All
          </button>
          {trades.map((t) => {
            const on = filter.includes(t.slug);
            return (
              <button
                key={t.slug}
                type="button"
                onClick={() => toggle(t.slug)}
                aria-pressed={on}
                className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border py-1 pl-1 pr-3 text-sm font-semibold", on ? "border-navy-900 bg-navy-900 text-white" : "border-navy-200 bg-white text-navy-700")}
              >
                <TradeBadge trade={t} className="h-6 w-6" /> {t.title}
                {area && counts && <span className={cn("text-xs", on ? "text-brand-300" : "text-navy-400")}>{c(t.slug).total}</span>}
              </button>
            );
          })}
        </div>
        {filter.length > 0 && area && counts && (
          <p className="mx-4 mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <b>{plural(picked, "worker")}</b> for {shown.map((t) => t.title).join(" + ")} around {area.label}
            {pickedFree > 0 && <> · {pickedFree} free soon</>}
          </p>
        )}
      </section>

      {/* ---------- 3. trade tiles with counts ---------- */}
      <section className="px-4 pt-5">
        <div className="flex items-end justify-between">
          <h2 className="text-lg font-semibold text-navy-900">Choose a service</h2>
          <span className="font-mono text-xs font-bold text-navy-400">{shown.length} SERVICES</span>
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/home/${t.slug}`}
                data-ripple
                className="group relative isolate flex aspect-[1/1.08] flex-col overflow-hidden rounded-[26px] p-3.5 text-white shadow-[0_10px_24px_-12px_rgba(13,27,56,.55)] transition-transform duration-200 active:scale-[.97]"
              >
                <TradeTileArt trade={t} index={trades.indexOf(t)} />
                <span className="relative mt-auto">
                  {area && (
                    <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-bold ring-1 ring-white/40 backdrop-blur-sm">
                      <Users className="h-3 w-3" />
                      {!counts ? "…" : c(t.slug).total ? `${plural(c(t.slug).total, "worker")}${c(t.slug).free ? ` · ${c(t.slug).free} free` : ""}` : "None yet"}
                    </span>
                  )}
                  <span className="block text-[15px] font-bold leading-tight drop-shadow-sm">{t.title}</span>
                  <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-white/85">{t.short}</span>
                </span>
                <span className="absolute bottom-3 right-3 grid h-7 w-7 place-items-center rounded-full bg-white/25 opacity-0 ring-1 ring-white/40 transition group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- help strip ---------- */}
      <section className="mx-4 mt-6 flex items-center gap-3 rounded-3xl bg-white p-4 shadow-[0_1px_3px_rgba(13,27,56,.12)]">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-navy-900">Not sure what you need?</p>
          <p className="text-sm text-navy-500">Talk to us — we&apos;ll guide you.</p>
        </div>
        {info.whatsapp && (
          <a href={info.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" data-ripple className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
            <MessageCircle className="h-5 w-5" />
          </a>
        )}
        {info.phoneHref && (
          <a href={info.phoneHref} aria-label="Call" data-ripple className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-800">
            <Phone className="h-5 w-5" />
          </a>
        )}
      </section>
    </div>
  );
}
