"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, Check, ChevronDown, CircleCheck, ClipboardList, Inbox, IndianRupee, Lightbulb, MapPin, MessageCircle, Phone, QrCode, RefreshCw, X } from "lucide-react";
import { QrCheckout } from "@/components/dashboard/QrCheckout";
import { TradeBadge } from "@/components/trades/TradeArt";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { authedFetch } from "@/lib/firebase";
import { tradeBySlug, type Booking } from "@/lib/trades";
import { cn, formatDate } from "@/lib/utils";

/** Loads /api/bookings for one side, refreshing when the app comes back to the front. */
function useBookings(as: "customer" | "worker") {
  const [data, setData] = useState<{ locked?: boolean; items: Booking[] } | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    authedFetch(`/api/bookings?as=${as}`)
      .then((d) => {
        setData(d);
        setError("");
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Could not load requests");
        setData((d) => d ?? { items: [] });
      });
  }, [as]);
  useEffect(load, [load]);
  // a customer with an accepted job is checked often, so Pay shows up as soon as the work is marked done
  const every = as === "customer" && data?.items.some((b) => b.status === "accepted") ? 10000 : 60000;
  useEffect(() => {
    const onFocus = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onFocus);
    const t = window.setInterval(onFocus, every);
    return () => {
      document.removeEventListener("visibilitychange", onFocus);
      window.clearInterval(t);
    };
  }, [load, every]);
  return { data, error, setError, load };
}

const when = (b: Booking) => [b.preferredDate ? formatDate(new Date(`${b.preferredDate}T00:00:00`)) : "", b.timeSlot].filter(Boolean).join(" · ");
const ago = (ms: number | null) => (ms ? formatDate(new Date(ms), true) : "");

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

function Detail({ icon: Icon, children }: { icon: typeof MapPin; children: React.ReactNode }) {
  return (
    <p className="flex gap-2 text-sm text-navy-700">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

/* ------------------------------------------------------------------ customer */

const customerText: Record<string, (b: Booking) => string> = {
  pending: (b) => `Waiting for ${b.workerName} to reply`,
  accepted: (b) => `${b.workerName} accepted — they will contact you`,
  declined: (b) => `${b.workerName} can't take this job`,
  completed: () => "Work done",
  cancelled: () => "You cancelled this request",
};

/** The money part of a booking: its price, then a Pay button once the work is done, then the receipt. */
function BookingPay({ b, onPay }: { b: Booking; onPay: () => void }) {
  if (b.paid)
    return (
      <p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800">
        <CircleCheck className="h-4 w-4 shrink-0" /> Paid ₹{b.amount} in the app{b.paidAt ? ` · ${formatDate(new Date(b.paidAt))}` : ""}
        {b.paymentTest && " · test"}
      </p>
    );
  if (b.status === "completed" && b.amount)
    return (
      <div className="mt-3 rounded-2xl bg-brand-50 p-4">
        <p className="text-sm text-navy-700">{b.workerName} finished the work. Please pay here in the app, not by cash or to a personal UPI.</p>
        <button onClick={onPay} className="btn-primary mt-3 w-full py-3.5 text-base">
          <QrCode className="h-5 w-5" /> Pay ₹{b.amount}
        </button>
      </div>
    );
  if (b.status === "completed") return <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">{b.workerName} still has to enter the amount. The Pay button appears here after that.</p>;
  if (b.status !== "pending" && b.status !== "accepted") return null;
  return (
    <p className="mt-3 flex items-center gap-2 text-sm text-navy-700">
      <IndianRupee className="h-4 w-4 shrink-0 text-brand-500" />
      <span>{b.amount ? <><b>₹{b.amount}</b>, pay here in the app after the work is done</> : "Price after inspection, pay here in the app after the work is done"}</span>
    </p>
  );
}

/** Customer dashboard (web app): booking requests sent to workers. */
export function CustomerBookings() {
  const { data, error, setError, load } = useBookings("customer");
  const [paying, setPaying] = useState<Booking | null>(null);

  async function cancel(b: Booking) {
    if (!confirm(`Cancel your ${b.tradeTitle} request to ${b.workerName}?`)) return;
    try {
      await authedFetch("/api/bookings", { method: "PATCH", body: JSON.stringify({ id: b.id, action: "cancel" }) });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not cancel");
    }
  }

  return (
    <section className="card p-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <ClipboardList className="h-5 w-5 text-brand-500" /> My bookings
        </h2>
        <button onClick={load} className="rounded-full p-2 text-navy-400 hover:bg-navy-50" aria-label="Refresh">
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>
      {error && <Alert type="error" className="mt-4">{error}</Alert>}
      {data === null ? (
        <div className="grid place-items-center py-10">
          <Spinner />
        </div>
      ) : data.items.length === 0 ? (
        <div className="py-10 text-center">
          <p className="font-semibold">No bookings yet</p>
          <p className="mt-1 text-sm text-navy-500">Find a plumber, electrician or other worker near you.</p>
          <Link href="/home" className="btn-primary mt-4">
            Home solutions
          </Link>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {data.items.map((b) => {
            const t = tradeBySlug(b.trade);
            return (
              <li key={b.id} className="rounded-2xl border border-navy-100 p-4">
                <div className="flex items-start gap-3">
                  {t && <TradeBadge trade={t} className="h-11 w-11" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">
                        {b.tradeTitle} · {b.workerName}
                      </p>
                      <Badge value={b.status} />
                    </div>
                    <p className="text-sm text-navy-500">{customerText[b.status]?.(b) ?? b.status}</p>
                    <p className="text-xs text-navy-400">Sent {ago(b.createdAt)}</p>
                  </div>
                </div>
                {b.problem && <p className="mt-3 line-clamp-2 text-sm text-navy-700">{b.problem}</p>}
                {b.postponed && b.preferredDate && (b.status === "pending" || b.status === "accepted") && (
                  <p className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
                    <CalendarClock className="h-4 w-4 shrink-0" /> {b.workerName} moved the visit to <b>{when(b)}</b>
                  </p>
                )}
                {b.photos && b.photos.length > 0 && (
                  <div className="mt-3">
                    <Photos urls={b.photos} />
                  </div>
                )}
                {b.workerNote && <p className="mt-2 rounded-xl bg-navy-50 px-3 py-2 text-sm text-navy-700">“{b.workerNote}” — {b.workerName}</p>}
                <BookingPay b={b} onPay={() => setPaying(b)} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {b.workerPhone && (
                    <a href={`tel:${b.workerPhone}`} className="btn-primary btn-sm">
                      <Phone className="h-4 w-4" /> Call {b.workerName.split(/\s+/)[0]}
                    </a>
                  )}
                  {(b.status === "pending" || b.status === "accepted") && (
                    <button onClick={() => cancel(b)} className="btn-outline btn-sm">
                      <X className="h-4 w-4" /> Cancel
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {paying && (
        <QrCheckout
          bookingId={paying.id}
          amount={paying.amount ?? 0}
          description={`${paying.tradeTitle} · ${paying.workerName}`}
          doneLabel="Back to my bookings"
          onClose={() => {
            setPaying(null);
            load();
          }}
          onSuccess={() => {
            setPaying(null);
            load();
          }}
        />
      )}
    </section>
  );
}

/* -------------------------------------------------------------------- worker */

function WorkerBookingCard({ b, onAction }: { b: Booking; onAction: (b: Booking, action: "accept" | "decline" | "complete") => Promise<void> }) {
  const [open, setOpen] = useState(b.status === "pending");
  const [busy, setBusy] = useState("");
  const t = tradeBySlug(b.trade);
  const act = async (action: "accept" | "decline" | "complete") => {
    setBusy(action);
    await onAction(b, action);
    setBusy("");
  };
  const phone = (b.customerPhone || "").replace(/[^\d+]/g, "");
  const wa = phone ? `https://wa.me/${phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}` : "";

  return (
    <li className={cn("overflow-hidden rounded-2xl border", b.status === "pending" ? "border-brand-300 bg-brand-50/40" : "border-navy-100 bg-white")}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-start gap-3 p-4 text-left">
        {t && <TradeBadge trade={t} className="h-11 w-11" />}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug text-navy-900">
            {b.area?.label ? (
              <>
                From <span className="text-brand-700">{b.area.label}</span>, {b.customerName} wants a {b.tradeTitle.toLowerCase()}
              </>
            ) : (
              <>
                {b.customerName} wants a {b.tradeTitle.toLowerCase()}
              </>
            )}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-navy-400">
            <Badge value={b.status} /> {ago(b.createdAt)}
          </span>
        </span>
        <ChevronDown className={cn("mt-1 h-5 w-5 shrink-0 text-navy-400 transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-3 border-t border-navy-100 bg-white p-4">
          <Photos urls={b.photos} />
          {b.problem && <p className="whitespace-pre-line text-navy-800">{b.problem}</p>}
          {b.suggestions && <Detail icon={Lightbulb}>{b.suggestions}</Detail>}
          {when(b) && <Detail icon={CalendarClock}>{when(b)}</Detail>}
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
            {b.status === "pending" && (
              <>
                <button disabled={!!busy} onClick={() => act("accept")} className="btn-primary btn-sm">
                  {busy === "accept" ? <Spinner /> : <Check className="h-4 w-4" />} Accept
                </button>
                <button disabled={!!busy} onClick={() => act("decline")} className="btn-outline btn-sm">
                  <X className="h-4 w-4" /> Decline
                </button>
              </>
            )}
            {b.status === "accepted" && (
              <>
                <button disabled={!!busy} onClick={() => act("complete")} className="btn-primary btn-sm">
                  {busy === "complete" ? <Spinner /> : <Check className="h-4 w-4" />} Mark work done
                </button>
                <button disabled={!!busy} onClick={() => act("decline")} className="btn-outline btn-sm">
                  Can&apos;t do it
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

/** Worker dashboard (web app): customers who asked this worker for a job. */
export function WorkerBookings() {
  const { data, error, setError, load } = useBookings("worker");

  async function onAction(b: Booking, action: "accept" | "decline" | "complete") {
    if (action === "decline" && !confirm(`Decline ${b.customerName}'s request?`)) return;
    try {
      await authedFetch("/api/bookings", { method: "PATCH", body: JSON.stringify({ id: b.id, action }) });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update");
    }
  }

  const pending = data?.items.filter((b) => b.status === "pending").length ?? 0;

  return (
    <section className="card p-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Inbox className="h-5 w-5 text-brand-500" /> Customer requests
          {pending > 0 && <span className="rounded-full bg-brand-500 px-2 py-0.5 text-xs font-bold text-white">{pending} new</span>}
        </h2>
        <button onClick={load} className="rounded-full p-2 text-navy-400 hover:bg-navy-50" aria-label="Refresh">
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>
      {error && <Alert type="error" className="mt-4">{error}</Alert>}
      {data === null ? (
        <div className="grid place-items-center py-10">
          <Spinner />
        </div>
      ) : data.locked ? (
        <Alert type="info" className="mt-4">
          Pay ₹50 to see customer details and reply.
        </Alert>
      ) : data.items.length === 0 ? (
        <p className="py-10 text-center text-sm text-navy-500">No customer requests yet. Customers in your work area can find you under Home solutions.</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {data.items.map((b) => (
            <WorkerBookingCard key={b.id} b={b} onAction={onAction} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** Short preview list for the ₹50 pay pop-up: who is trying to reach the worker. */
export function useBookingTeaser() {
  const [items, setItems] = useState<{ id: string; customerName: string; tradeTitle: string; area: { label: string } | null }[]>([]);
  useEffect(() => {
    authedFetch("/api/bookings?as=worker")
      .then((d) => setItems((d.items ?? []).filter((b: Booking) => b.status === "pending")))
      .catch(() => setItems([]));
  }, []);
  return items;
}
