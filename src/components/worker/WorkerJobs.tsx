"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CalendarX2,
  Check,
  ChevronDown,
  Clock,
  Hand,
  Inbox,
  IndianRupee,
  Lightbulb,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCw,
  X,
} from "lucide-react";
import { TradeBadge } from "@/components/trades/TradeArt";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { authedFetch } from "@/lib/firebase";
import { addDays, dayLabel, todayYmd } from "@/lib/availability";
import { timeSlots, tradeBySlug, workerPayText, type Booking, type OpenRequest } from "@/lib/trades";
import { cn, formatDate } from "@/lib/utils";

/* ------------------------------------------------------------------ data */

export type WorkerJobsData = { locked: boolean; bookings: Booking[]; open: OpenRequest[] };
type Action = "accept" | "decline" | "complete" | "postpone" | "amount";

/** The worker's own requests + open requests in their area & trades. Refreshes when the app comes back. */
export function useWorkerJobs() {
  const [data, setData] = useState<WorkerJobsData | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const [b, o] = await Promise.all([authedFetch("/api/bookings?as=worker"), authedFetch("/api/worker/open-jobs").catch(() => ({ items: [] }))]);
      setData({ locked: Boolean(b.locked), bookings: b.items ?? [], open: o.items ?? [] });
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your requests");
      setData((d) => d ?? { locked: false, bookings: [], open: [] });
    }
  }, []);
  useEffect(() => {
    load();
    const onFocus = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onFocus);
    const t = window.setInterval(onFocus, 60000);
    return () => {
      document.removeEventListener("visibilitychange", onFocus);
      window.clearInterval(t);
    };
  }, [load]);

  const act = useCallback(
    async (b: Booking, action: Action, extra: Record<string, unknown> = {}) => {
      if (action === "decline" && !confirm(`Decline ${b.customerName}'s request?`)) return false;
      try {
        await authedFetch("/api/bookings", { method: "PATCH", body: JSON.stringify({ id: b.id, action, ...extra }) });
        await load();
        return true;
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not update");
        return false;
      }
    },
    [load],
  );

  const take = useCallback(
    async (o: OpenRequest) => {
      try {
        await authedFetch("/api/worker/open-jobs", { method: "POST", body: JSON.stringify({ id: o.id }) });
        await load();
        return true;
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not take this job");
        await load();
        return false;
      }
    },
    [load],
  );

  return { data, error, setError, load, act, take };
}
export type WorkerJobs = ReturnType<typeof useWorkerJobs>;

const isNew = (b: Booking) => b.status === "pending";
const isUpcoming = (b: Booking) => b.status === "accepted";
const isHistory = (b: Booking) => ["completed", "declined", "cancelled"].includes(b.status);
const areaOf = (b: Booking) => b.area?.label || "Other area";
const ago = (ms: number | null) => (ms ? formatDate(new Date(ms), true) : "");
const visit = (b: Booking, today: string) => [b.preferredDate ? dayLabel(b.preferredDate, today) : "", b.timeSlot].filter(Boolean).join(" · ");

/* -------------------------------------------------------------- segments */

/** One card per skill: new requests, how many different areas they come from, upcoming jobs. */
export function SegmentStats({ data, skills }: { data: WorkerJobsData; skills: string[] }) {
  const rows = skills
    .map((slug) => {
      const t = tradeBySlug(slug);
      if (!t) return null;
      const places = [
        ...data.bookings.filter((b) => b.trade === slug && isNew(b)).map(areaOf),
        ...data.open.filter((o) => o.trade === slug).map((o) => o.areaLabel || "Other area"),
      ];
      const byArea = new Map<string, number>();
      places.forEach((p) => byArea.set(p, (byArea.get(p) ?? 0) + 1));
      const top = [...byArea.entries()].sort((a, b) => b[1] - a[1]);
      return { t, count: places.length, areas: byArea.size, top, upcoming: data.bookings.filter((b) => b.trade === slug && isUpcoming(b)).length };
    })
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  if (!rows.length)
    return <Alert type="warning">Add your skills and work area (My work profile below) so you get requests from customers near you.</Alert>;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {rows.map(({ t, count, areas, top, upcoming }) => (
        <Link key={t.slug} href={`/dashboard/worker/requests?trade=${t.slug}`} data-ripple className="block rounded-3xl border border-navy-100 bg-white p-4 shadow-sm transition active:scale-[.99]">
          <div className="flex items-center gap-3">
            <TradeBadge trade={t} className="h-11 w-11" />
            <p className="min-w-0 flex-1 truncate font-semibold text-navy-900">{t.title}</p>
            <ArrowRight className="h-4 w-4 text-navy-300" />
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-extrabold leading-none text-navy-900">{count}</span>
            <span className="pb-0.5 text-sm text-navy-500">
              new {count === 1 ? "request" : "requests"}
              {count > 0 && (
                <>
                  {" "}
                  from <b className="text-navy-800">{areas}</b> {areas === 1 ? "area" : "areas"}
                </>
              )}
            </span>
          </div>
          {top.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {top.slice(0, 3).map(([place, n]) => (
                <span key={place} className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-700">
                  <MapPin className="h-3 w-3 text-brand-500" /> {place}
                  {n > 1 && <span className="text-navy-400">×{n}</span>}
                </span>
              ))}
              {top.length > 3 && <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-500">+{top.length - 3} more</span>}
            </div>
          )}
          <p className="mt-3 text-xs font-medium text-navy-500">
            {upcoming} upcoming {upcoming === 1 ? "job" : "jobs"}
          </p>
        </Link>
      ))}
    </div>
  );
}

/** New / Upcoming / Done totals across all skills. */
export function JobTotals({ data }: { data: WorkerJobsData }) {
  const fresh = data.bookings.filter(isNew).length + data.open.length;
  const up = data.bookings.filter(isUpcoming).length;
  const done = data.bookings.filter((b) => b.status === "completed").length;
  const cells = [
    { label: "New requests", value: fresh, href: "/dashboard/worker/requests", tone: "bg-brand-500 text-white" },
    { label: "Upcoming", value: up, href: "/dashboard/worker/requests?tab=upcoming", tone: "bg-sky-600 text-white" },
    { label: "Completed", value: done, href: "/dashboard/worker/requests?tab=history", tone: "bg-emerald-600 text-white" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {cells.map((c) => (
        <Link key={c.label} href={c.href} data-ripple className={cn("rounded-3xl px-3 py-4 shadow-sm", c.tone)}>
          <p className="text-3xl font-extrabold leading-none">{c.value}</p>
          <p className="mt-1.5 text-xs font-semibold opacity-90">{c.label}</p>
        </Link>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------- timeline */

/** Accepted jobs in date order, grouped Today / Tomorrow / date / date not fixed. */
export function UpcomingTimeline({ bookings, limit }: { bookings: Booking[]; limit?: number }) {
  const today = todayYmd();
  const list = bookings
    .filter(isUpcoming)
    .sort((a, b) => (a.preferredDate || "9999").localeCompare(b.preferredDate || "9999") || (a.createdAt ?? 0) - (b.createdAt ?? 0))
    .slice(0, limit ?? 100);
  if (!list.length) return <p className="py-6 text-center text-sm text-navy-500">No upcoming jobs. Accept a request and it shows here.</p>;

  const groups: { label: string; overdue: boolean; items: Booking[] }[] = [];
  for (const b of list) {
    const overdue = Boolean(b.preferredDate && b.preferredDate < today);
    const label = !b.preferredDate ? "Date not fixed" : overdue ? "Past date — finish or postpone" : dayLabel(b.preferredDate, today);
    const g = groups.find((x) => x.label === label);
    if (g) g.items.push(b);
    else groups.push({ label, overdue, items: [b] });
  }

  return (
    <ol className="space-y-5">
      {groups.map((g) => (
        <li key={g.label}>
          <p className={cn("mb-2 text-xs font-bold uppercase tracking-wider", g.overdue ? "text-rose-600" : "text-navy-400")}>{g.label}</p>
          <ol className="relative space-y-3 border-l-2 border-navy-100 pl-5">
            {g.items.map((b) => {
              const t = tradeBySlug(b.trade);
              const phone = (b.customerPhone || "").replace(/[^\d+]/g, "");
              return (
                <li key={b.id} className="relative">
                  <span className={cn("absolute -left-[27px] top-3 h-3 w-3 rounded-full ring-4 ring-white", g.overdue ? "bg-rose-500" : "bg-sky-500")} />
                  <div className="flex items-center gap-3 rounded-2xl border border-navy-100 bg-white p-3">
                    {t && <TradeBadge trade={t} className="h-10 w-10" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {b.customerName} · {b.tradeTitle}
                      </p>
                      <p className="flex flex-wrap items-center gap-x-2 text-xs text-navy-500">
                        {b.timeSlot && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {b.timeSlot}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {areaOf(b)}
                        </span>
                      </p>
                    </div>
                    {phone && (
                      <a href={`tel:${phone}`} aria-label={`Call ${b.customerName}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                        <Phone className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </li>
      ))}
    </ol>
  );
}

/* ----------------------------------------------------------------- cards */

function Detail({ icon: Icon, children }: { icon: typeof MapPin; children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-sm text-navy-700">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

function Photos({ urls }: { urls?: string[] }) {
  if (!urls?.length) return null;
  return (
    <div className="grid grid-cols-4 gap-2">
      {urls.map((u) => (
        <a key={u} href={u} target="_blank" rel="noopener" className="block aspect-square overflow-hidden rounded-xl bg-navy-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={u} alt="Problem photo" className="h-full w-full object-cover" loading="lazy" />
        </a>
      ))}
    </div>
  );
}

/** Pick a new day (and time) for the visit. */
function PostponePanel({ b, onSave, onCancel }: { b: Booking; onSave: (extra: Record<string, unknown>) => Promise<void>; onCancel: () => void }) {
  const today = todayYmd();
  const quick = [1, 2, 3, 7].map((n) => addDays(today, n));
  const [date, setDate] = useState(b.preferredDate && b.preferredDate > today ? b.preferredDate : quick[0]!);
  const [slot, setSlot] = useState(b.timeSlot && timeSlots.includes(b.timeSlot) ? b.timeSlot : timeSlots[timeSlots.length - 1]!);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-3 rounded-2xl bg-amber-50 p-4">
      <p className="font-semibold text-amber-900">Move this visit to</p>
      <div className="flex flex-wrap gap-2">
        {quick.map((d) => (
          <button key={d} type="button" onClick={() => setDate(d)} className={cn("rounded-full border-2 px-3 py-1.5 text-sm font-semibold", date === d ? "border-amber-500 bg-amber-500 text-white" : "border-amber-200 bg-white text-navy-700")}>
            {dayLabel(d, today)}
          </button>
        ))}
        <input type="date" min={today} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="input w-auto py-1.5 text-sm" aria-label="Other date" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {timeSlots.map((t) => (
          <button key={t} type="button" onClick={() => setSlot(t)} className={cn("rounded-xl border-2 px-2 py-2 text-left text-xs font-semibold", slot === t ? "border-amber-500 bg-white text-amber-900" : "border-transparent bg-white/70 text-navy-600")}>
            {t}
          </button>
        ))}
      </div>
      <input className="input text-sm" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Message for the customer (optional)" maxLength={300} />
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onSave({ date, timeSlot: slot, ...(note.trim() ? { note: note.trim() } : {}) });
            setBusy(false);
          }}
          className="btn-primary btn-sm flex-1"
        >
          {busy ? <Spinner /> : <CalendarClock className="h-4 w-4" />} Save new date
        </button>
        <button type="button" onClick={onCancel} className="btn-outline btn-sm">
          Cancel
        </button>
      </div>
    </div>
  );
}

/** For workers without a fixed charge: what the customer has to pay in the app. */
function AmountPanel({ b, onSave, onCancel }: { b: Booking; onSave: (amount: number) => Promise<void>; onCancel: () => void }) {
  const [value, setValue] = useState(b.amount ? String(b.amount) : "");
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onSave(Number(value));
        setBusy(false);
      }}
      className="space-y-3 rounded-2xl bg-emerald-50 p-4"
    >
      <label className="block font-semibold text-emerald-900" htmlFor={`amount-${b.id}`}>
        How much does {b.customerName.split(/\s+/)[0]} have to pay?
      </label>
      <div className="relative">
        <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
        <input id={`amount-${b.id}`} className="input pl-9" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="e.g. 300" />
      </div>
      <div className="flex gap-2">
        <button disabled={busy || !Number(value)} className="btn-primary btn-sm flex-1">
          {busy ? <Spinner /> : <Check className="h-4 w-4" />} {isUpcoming(b) ? "Work done" : "Save amount"}
        </button>
        <button type="button" onClick={onCancel} className="btn-outline btn-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}

function BookingCard({ b, jobs, locked, defaultOpen }: { b: Booking; jobs: WorkerJobs; locked: boolean; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [busy, setBusy] = useState("");
  const [moving, setMoving] = useState(false);
  const [pricing, setPricing] = useState(false);
  const pay = workerPayText(b);
  const t = tradeBySlug(b.trade);
  const today = todayYmd();
  const phone = (b.customerPhone || "").replace(/[^\d+]/g, "");
  const wa = phone ? `https://wa.me/${phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}` : "";
  const run = async (action: Action, extra?: Record<string, unknown>) => {
    setBusy(action);
    const ok = await jobs.act(b, action, extra);
    setBusy("");
    if (ok) {
      setMoving(false);
      setPricing(false);
    }
  };

  return (
    <li className={cn("overflow-hidden rounded-2xl border", isNew(b) ? "border-brand-300 bg-brand-50/40" : "border-navy-100 bg-white")}>
      <button type="button" onClick={() => !locked && setOpen((o) => !o)} className="flex w-full items-start gap-3 p-4 text-left">
        {t && <TradeBadge trade={t} className="h-11 w-11" />}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug text-navy-900">
            {b.area?.label ? (
              <>
                From <span className="text-brand-700">{b.area.label}</span>, {b.customerName} wants a {String(b.tradeTitle || "").toLowerCase()}
              </>
            ) : (
              <>
                {b.customerName} wants a {String(b.tradeTitle || "").toLowerCase()}
              </>
            )}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-navy-400">
            <Badge value={b.status} />
            {b.status === "completed" && b.amount ? (
              <span className={cn("rounded-full px-2 py-0.5 font-semibold", b.paid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800")}>
                ₹{b.amount} {b.paid ? "paid" : "not paid yet"}
              </span>
            ) : null}
            {b.postponed && <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">Moved</span>}
            {visit(b, today) ? <span className="font-medium text-navy-600">{visit(b, today)}</span> : ago(b.createdAt)}
          </span>
        </span>
        {!locked && <ChevronDown className={cn("mt-1 h-5 w-5 shrink-0 text-navy-400 transition", open && "rotate-180")} />}
      </button>
      {open && !locked && (
        <div className="space-y-3 border-t border-navy-100 bg-white p-4">
          <Photos urls={b.photos} />
          {b.problem && <p className="whitespace-pre-line text-navy-800">{b.problem}</p>}
          {b.suggestions && <Detail icon={Lightbulb}>{b.suggestions}</Detail>}
          {visit(b, today) && <Detail icon={CalendarClock}>{visit(b, today)}</Detail>}
          {b.address && (
            <Detail icon={MapPin}>
              {b.address}
              {b.area && (
                <a href={`https://maps.google.com/?q=${b.area.lat},${b.area.lng}`} target="_blank" rel="noopener" className="ml-2 font-semibold text-brand-700">
                  Open map
                </a>
              )}
            </Detail>
          )}
          {pay && <Detail icon={IndianRupee}>{pay}</Detail>}
          {b.workerNote && <p className="rounded-xl bg-navy-50 px-3 py-2 text-sm text-navy-600">Your note: “{b.workerNote}”</p>}
          {moving ? (
            <PostponePanel b={b} onSave={(extra) => run("postpone", extra)} onCancel={() => setMoving(false)} />
          ) : pricing ? (
            <AmountPanel b={b} onSave={(amount) => run(isUpcoming(b) ? "complete" : "amount", { amount })} onCancel={() => setPricing(false)} />
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              {phone && (
                <a href={`tel:${phone}`} className="btn-dark btn-sm">
                  <Phone className="h-4 w-4" /> Call {b.customerName.split(/\s+/)[0]}
                </a>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              )}
              {isNew(b) && (
                <button disabled={!!busy} onClick={() => run("accept")} className="btn-primary btn-sm">
                  {busy === "accept" ? <Spinner /> : <Check className="h-4 w-4" />} Accept
                </button>
              )}
              {isUpcoming(b) && (
                <button disabled={!!busy} onClick={() => (b.amount || !b.customerId ? run("complete") : setPricing(true))} className="btn-primary btn-sm">
                  {busy === "complete" ? <Spinner /> : <Check className="h-4 w-4" />} Work done
                </button>
              )}
              {b.status === "completed" && !b.paid && !b.amountFixed && b.customerId && (
                <button onClick={() => setPricing(true)} className={cn(b.amount ? "btn-outline" : "btn-primary", "btn-sm")}>
                  <IndianRupee className="h-4 w-4" /> {b.amount ? "Change amount" : "Enter amount"}
                </button>
              )}
              {(isNew(b) || isUpcoming(b)) && (
                <>
                  <button disabled={!!busy} onClick={() => setMoving(true)} className="btn-outline btn-sm">
                    <CalendarClock className="h-4 w-4" /> Postpone
                  </button>
                  <button disabled={!!busy} onClick={() => run("decline")} className="btn-outline btn-sm text-rose-600">
                    <X className="h-4 w-4" /> {isNew(b) ? "Decline" : "Can't do it"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function OpenCard({ o, jobs, locked }: { o: OpenRequest; jobs: WorkerJobs; locked: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const t = tradeBySlug(o.trade);
  return (
    <li className="overflow-hidden rounded-2xl border border-dashed border-brand-300 bg-white">
      <button type="button" onClick={() => !locked && setOpen((v) => !v)} className="flex w-full items-start gap-3 p-4 text-left">
        {t && <TradeBadge trade={t} className="h-11 w-11" />}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug text-navy-900">
            From <span className="text-brand-700">{o.areaLabel}</span>
            {o.customerName ? `, ${o.customerName}` : ", a customer"} needs a {String(o.tradeTitle || "").toLowerCase()}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-navy-500">
            <span className="rounded-full bg-brand-100 px-2 py-0.5 font-bold text-brand-800">Open job</span>
            {o.distanceKm !== null && (
              <span className="inline-flex items-center gap-1">
                <Navigation className="h-3 w-3" /> {o.distanceKm < 1 ? "under 1 km" : `${o.distanceKm} km`}
              </span>
            )}
            {o.when && <span>{o.when}</span>}
          </span>
        </span>
        {!locked && <ChevronDown className={cn("mt-1 h-5 w-5 shrink-0 text-navy-400 transition", open && "rotate-180")} />}
      </button>
      {open && !locked && (
        <div className="space-y-3 border-t border-navy-100 p-4">
          <Photos urls={o.photos} />
          {o.problem && <p className="whitespace-pre-line text-navy-800">{o.problem}</p>}
          <p className="text-xs text-navy-500">Take this job to see the customer&apos;s phone number and address. First worker to take it gets it.</p>
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await jobs.take(o);
              setBusy(false);
            }}
            className="btn-primary btn-sm"
          >
            {busy ? <Spinner /> : <Hand className="h-4 w-4" />} Take this job
          </button>
        </div>
      )}
    </li>
  );
}

/* ------------------------------------------------------------------ list */

const tabs = [
  { key: "new", label: "New" },
  { key: "upcoming", label: "Upcoming" },
  { key: "history", label: "History" },
] as const;
export type JobTab = (typeof tabs)[number]["key"];

/** Requests board: New / Upcoming / History, filter by skill. */
export function JobBoard({ jobs, skills, initialTab = "new", initialTrade = "", limit, showTabs = true }: { jobs: WorkerJobs; skills: string[]; initialTab?: JobTab; initialTrade?: string; limit?: number; showTabs?: boolean }) {
  const [tab, setTab] = useState<JobTab>(initialTab);
  const [trade, setTrade] = useState(initialTrade);
  const { data, error, load } = jobs;

  const items = useMemo(() => {
    if (!data) return { bookings: [] as Booking[], open: [] as OpenRequest[] };
    const byTrade = <T extends { trade: string }>(x: T) => !trade || x.trade === trade;
    const pick = tab === "new" ? isNew : tab === "upcoming" ? isUpcoming : isHistory;
    let bookings = data.bookings.filter(pick).filter(byTrade);
    if (tab === "upcoming") bookings = bookings.sort((a, b) => (a.preferredDate || "9999").localeCompare(b.preferredDate || "9999"));
    return { bookings, open: tab === "new" ? data.open.filter(byTrade) : [] };
  }, [data, tab, trade]);

  const total = items.bookings.length + items.open.length;
  const cap = limit ?? Infinity;
  const shownBookings = items.bookings.slice(0, cap);
  const shownOpen = items.open.slice(0, Math.max(0, cap - shownBookings.length));
  const count = (k: JobTab) => {
    if (!data) return 0;
    const f = (x: { trade: string }) => !trade || x.trade === trade;
    if (k === "new") return data.bookings.filter(isNew).filter(f).length + data.open.filter(f).length;
    return data.bookings.filter(k === "upcoming" ? isUpcoming : isHistory).filter(f).length;
  };

  return (
    <div>
      {showTabs && (
        <div className="flex items-center gap-2">
          <div className="flex flex-1 gap-1 rounded-full bg-navy-100/70 p-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={cn("flex-1 rounded-full px-3 py-2 text-sm font-semibold transition", tab === t.key ? "bg-white text-navy-900 shadow-sm" : "text-navy-500")}
              >
                {t.label}
                {count(t.key) > 0 && <span className={cn("ml-1.5 text-xs", tab === t.key ? "text-brand-600" : "text-navy-400")}>{count(t.key)}</span>}
              </button>
            ))}
          </div>
          <button onClick={load} className="grid h-10 w-10 place-items-center rounded-full text-navy-400 hover:bg-navy-50" aria-label="Refresh">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      )}
      {showTabs && skills.length > 1 && (
        <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
          <button type="button" onClick={() => setTrade("")} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold", !trade ? "border-navy-900 bg-navy-900 text-white" : "border-navy-200 bg-white text-navy-700")}>
            All skills
          </button>
          {skills.map((s) => {
            const t = tradeBySlug(s);
            if (!t) return null;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setTrade(s)}
                className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border py-1 pl-1 pr-3 text-sm font-semibold", trade === s ? "border-navy-900 bg-navy-900 text-white" : "border-navy-200 bg-white text-navy-700")}
              >
                <TradeBadge trade={t} className="h-6 w-6" /> {t.title}
              </button>
            );
          })}
        </div>
      )}

      {error && <Alert type="error" className="mt-4">{error}</Alert>}
      {data === null ? (
        <div className="grid place-items-center py-10">
          <Spinner />
        </div>
      ) : total === 0 ? (
        <div className="mt-4 rounded-3xl border-2 border-dashed border-navy-200 px-6 py-8 text-center">
          {tab === "new" ? <Inbox className="mx-auto h-9 w-9 text-navy-300" /> : <CalendarX2 className="mx-auto h-9 w-9 text-navy-300" />}
          <p className="mt-2 text-sm text-navy-500">
            {tab === "new" ? "No new requests right now. New jobs in your area show up here." : tab === "upcoming" ? "No upcoming jobs." : "Nothing here yet."}
          </p>
        </div>
      ) : (
        <>
          {data.locked && <Alert type="info" className="mt-4">Pay ₹50 to see customer details and reply.</Alert>}
          <ul className="mt-4 space-y-3">
            {shownBookings.map((b) => (
              <BookingCard key={b.id} b={b} jobs={jobs} locked={data.locked} defaultOpen={!limit && isNew(b)} />
            ))}
            {shownOpen.map((o) => (
              <OpenCard key={o.id} o={o} jobs={jobs} locked={data.locked} />
            ))}
          </ul>
          {total > cap && (
            <Link href="/dashboard/worker/requests" className="mt-3 flex items-center justify-center gap-1 text-sm font-semibold text-brand-700">
              See all {total} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </>
      )}
    </div>
  );
}
