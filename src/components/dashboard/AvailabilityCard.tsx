"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Pencil, Save, Sparkles } from "lucide-react";
import { AvailabilityCalendar, HoursPicker, NextSevenDays, WeekPattern } from "@/components/trades/AvailabilityFields";
import { Modal } from "@/components/ui/Modal";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { authedFetch } from "@/lib/firebase";
import { dayLabel, describeWeek, freeHours, hoursOn, nextFreeDay, normalizeAvailability, todayYmd, type Availability, type OpenJob } from "@/lib/availability";
import type { Booking } from "@/lib/trades";
import type { UserProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

/** open bookings → hours booked per day and number of jobs per day */
function useOpenJobs() {
  const [jobs, setJobs] = useState<OpenJob[]>([]);
  useEffect(() => {
    let alive = true;
    authedFetch("/api/bookings?as=worker")
      .then((d: { items: Booking[] }) => {
        if (alive) setJobs((d.items || []).filter((b) => b.status === "pending" || b.status === "accepted").map((b) => ({ trade: b.trade, preferredDate: b.preferredDate, createdAt: b.createdAt })));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return jobs;
}

function bookedMaps(av: Availability, jobs: OpenJob[]) {
  const today = todayYmd();
  // full-day capacity (nowHour 0) so "booked" isn't confused with hours already gone today
  const free = freeHours(av, jobs, today, 0);
  const hours: Record<string, number> = {};
  for (const [d, f] of free) {
    const used = hoursOn(av, d) - f;
    if (used > 0) hours[d] = used;
  }
  const count: Record<string, number> = {};
  for (const j of jobs) if (j.preferredDate) count[j.preferredDate] = (count[j.preferredDate] ?? 0) + 1;
  return { hours, count };
}

/** Worker dashboard: working week, hours, days off on a calendar and the next free day. */
export function AvailabilityCard({ profile }: { profile: UserProfile }) {
  const av = useMemo(() => normalizeAvailability(profile.availability), [profile.availability]);
  const jobs = useOpenJobs();
  const [editing, setEditing] = useState(false);
  const { hours: bookedHours, count } = useMemo(() => bookedMaps(av, jobs), [av, jobs]);
  const today = todayYmd();
  const next = nextFreeDay(av, jobs);
  const special = Object.entries(av.dates).sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <section className="card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <CalendarDays className="h-5 w-5 text-brand-500" /> My availability
        </h2>
        <button onClick={() => setEditing(true)} className="btn-outline btn-sm">
          <Pencil className="h-4 w-4" /> Edit
        </button>
      </div>
      <p className="mt-1 text-sm text-navy-500">{describeWeek(av)}</p>
      {!profile.availability && (
        <Alert type="info" className="mt-4">
          Set your working days and hours so customers see when you are free.
        </Alert>
      )}

      <div className="mt-4">
        <NextSevenDays value={av} booked={bookedHours} />
        <div className="mt-2 flex gap-4 text-[11px] font-medium text-navy-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-400" /> Working hours
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-600" /> Booked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Short day
          </span>
        </div>
      </div>

      <p className={cn("mt-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold", next ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800")}>
        <Sparkles className="h-4 w-4 shrink-0" />
        {next ? `Free for new work: ${dayLabel(next, today)}` : "Fully booked for now — new customers will wait"}
      </p>

      {special.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {special.slice(0, 5).map(([d, h]) => (
            <span key={d} className={cn("rounded-full px-3 py-1 text-xs font-semibold", h === 0 ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800")}>
              {dayLabel(d, today)} · {h === 0 ? "Day off" : `${h} hrs`}
            </span>
          ))}
          {special.length > 5 && <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-600">+{special.length - 5} more</span>}
        </div>
      )}

      {editing && <AvailabilityEditor initial={av} booked={count} onClose={() => setEditing(false)} />}
    </section>
  );
}

function AvailabilityEditor({ initial, booked, onClose }: { initial: Availability; booked: Record<string, number>; onClose: () => void }) {
  const [av, setAv] = useState<Availability>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setError("");
    if (!av.days.length) return setError("Choose at least one working day.");
    setBusy(true);
    try {
      await authedFetch("/api/worker/profile", { method: "PATCH", body: JSON.stringify({ availability: av }) });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={onClose} title="My availability">
      <div className="space-y-7">
        <div>
          <p className="label">1. Days you work</p>
          <p className="-mt-1 mb-3 text-xs text-navy-500">Tap a day to switch it on or off.</p>
          <WeekPattern value={av} onChange={setAv} />
        </div>
        <div>
          <p className="label">2. Hours on a working day</p>
          <HoursPicker value={av.hours} onChange={(hours) => setAv((s) => ({ ...s, hours }))} />
        </div>
        <div>
          <p className="label">3. Days off &amp; short days</p>
          <p className="-mt-1 mb-3 text-xs text-navy-500">Tap a date to mark a holiday, or a day you can work only a few hours.</p>
          <AvailabilityCalendar value={av} onChange={setAv} booked={booked} />
        </div>
        {error && <Alert type="error">{error}</Alert>}
        <button onClick={save} disabled={busy} className="btn-primary w-full py-3.5">
          {busy ? <Spinner /> : <Save className="h-4 w-4" />} Save availability
        </button>
      </div>
    </Modal>
  );
}
