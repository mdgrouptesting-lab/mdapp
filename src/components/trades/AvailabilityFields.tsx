"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  addDays,
  dayLabel,
  hourOptions,
  hoursOn,
  shortDayOptions,
  todayYmd,
  weekdayOf,
  weekdayShort,
  weekOrder,
  type Availability,
} from "@/lib/availability";
import { cn } from "@/lib/utils";

const MAX_BAR = 12;
const barPct = (h: number) => (h <= 0 ? 0 : Math.max(14, Math.min(100, (h / MAX_BAR) * 100)));

/** The normal week as a small bar chart — tap a day to switch it on / off. */
export function WeekPattern({ value, onChange }: { value: Availability; onChange?: (v: Availability) => void }) {
  const toggle = (d: number) =>
    onChange?.({ ...value, days: value.days.includes(d) ? value.days.filter((x) => x !== d) : [...value.days, d].sort((a, b) => a - b) });
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {weekOrder.map((d) => {
        const on = value.days.includes(d);
        return (
          <button
            key={d}
            type="button"
            disabled={!onChange}
            onClick={() => toggle(d)}
            aria-pressed={on}
            aria-label={`${weekdayShort[d]}: ${on ? "working" : "off"}`}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-2xl border-2 py-2 transition",
              on ? "border-brand-200 bg-brand-50" : "border-navy-100 bg-white",
              onChange && "active:scale-95",
            )}
          >
            <span className={cn("text-[11px] font-bold uppercase", on ? "text-brand-700" : "text-navy-400")}>{weekdayShort[d]}</span>
            <span className="flex h-14 w-5 items-end overflow-hidden rounded-full bg-navy-100">
              <span className="w-full rounded-full bg-brand-500 transition-all" style={{ height: `${on ? barPct(value.hours) : 0}%` }} />
            </span>
            <span className={cn("text-[11px] font-semibold", on ? "text-navy-800" : "text-navy-400")}>{on ? `${value.hours}h` : "Off"}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Hours in a normal working day. */
export function HoursPicker({ value, onChange }: { value: number; onChange: (h: number) => void }) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {hourOptions.map((h) => (
        <button
          key={h}
          type="button"
          onClick={() => onChange(h)}
          className={cn("rounded-xl border-2 py-2.5 text-center text-sm font-bold transition", value === h ? "border-brand-500 bg-brand-500 text-white" : "border-navy-100 bg-white text-navy-700")}
        >
          {h}h
        </button>
      ))}
    </div>
  );
}

/** The next 7 real days: working hours with the booked part shaded. */
export function NextSevenDays({ value, booked = {} }: { value: Availability; booked?: Record<string, number> }) {
  const today = todayYmd();
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {Array.from({ length: 7 }, (_, i) => {
        const d = addDays(today, i);
        const h = hoursOn(value, d);
        const b = Math.min(h, booked[d] ?? 0);
        const special = d in value.dates;
        return (
          <div key={d} className={cn("flex flex-col items-center gap-1 rounded-2xl py-2", i === 0 ? "bg-navy-900 text-white" : "bg-navy-50")}>
            <span className={cn("text-[10px] font-bold uppercase", i === 0 ? "text-brand-300" : "text-navy-400")}>{i === 0 ? "Today" : weekdayShort[weekdayOf(d)]}</span>
            <span className="text-sm font-bold">{Number(d.slice(8))}</span>
            <span className={cn("relative flex h-12 w-4 items-end overflow-hidden rounded-full", i === 0 ? "bg-white/15" : "bg-white")}>
              <span className={cn("absolute bottom-0 w-full rounded-full", special && h > 0 ? "bg-amber-400" : "bg-brand-400")} style={{ height: `${barPct(h)}%` }} />
              {b > 0 && <span className="absolute bottom-0 w-full rounded-full bg-sky-600" style={{ height: `${(b / Math.max(h, 1)) * barPct(h)}%` }} />}
            </span>
            <span className={cn("text-[10px] font-semibold", h ? "" : i === 0 ? "text-white/50" : "text-navy-400")}>{h ? `${h}h` : "Off"}</span>
          </div>
        );
      })}
    </div>
  );
}

const monthName = (y: number, m: number) => new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Month calendar. Tap a date, then pick: full day, short day (1–6 hrs) or day off.
 * Days the worker already has bookings get a small blue dot.
 */
export function AvailabilityCalendar({ value, onChange, booked = {} }: { value: Availability; onChange: (v: Availability) => void; booked?: Record<string, number> }) {
  const today = todayYmd();
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [y0, m0] = [Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1];
  const y = y0 + Math.floor((m0 + offset) / 12);
  const m = (m0 + offset) % 12;

  const cells = useMemo(() => {
    const first = `${y}-${pad(m + 1)}-01`;
    const lead = (weekdayOf(first) + 6) % 7; // Monday first
    const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return [...Array<string | null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${y}-${pad(m + 1)}-${pad(i + 1)}`)];
  }, [y, m]);

  const normal = (d: string) => (value.days.includes(weekdayOf(d)) ? value.hours : 0);
  const setDay = (d: string, h: number) => {
    const dates = { ...value.dates };
    if (h === normal(d)) delete dates[d];
    else dates[d] = h;
    onChange({ ...value, dates });
  };

  const shorts = shortDayOptions.filter((h) => h < value.hours);
  const ph = picked ? hoursOn(value, picked) : 0;
  const mode = !picked ? null : ph === 0 ? "off" : ph < value.hours ? "short" : "full";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" onClick={() => setOffset((o) => Math.max(0, o - 1))} disabled={offset === 0} className="grid h-9 w-9 place-items-center rounded-full hover:bg-navy-50 disabled:opacity-30" aria-label="Previous month">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="font-semibold text-navy-900">{monthName(y, m)}</p>
        <button type="button" onClick={() => setOffset((o) => Math.min(5, o + 1))} disabled={offset === 5} className="grid h-9 w-9 place-items-center rounded-full hover:bg-navy-50 disabled:opacity-30" aria-label="Next month">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {weekOrder.map((d) => (
          <span key={d} className="pb-1 text-[11px] font-bold uppercase text-navy-400">
            {weekdayShort[d]!.slice(0, 2)}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={`b${i}`} />;
          const past = d < today;
          const h = hoursOn(value, d);
          const special = d in value.dates;
          const sel = picked === d;
          return (
            <button
              key={d}
              type="button"
              disabled={past}
              onClick={() => setPicked(sel ? null : d)}
              className={cn(
                "relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm font-semibold transition",
                past && "text-navy-200",
                !past && h === 0 && (special ? "bg-rose-100 text-rose-600 line-through" : "text-navy-300"),
                !past && h > 0 && special && h < value.hours && "bg-amber-100 text-amber-800",
                !past && h > 0 && !(special && h < value.hours) && "bg-white text-navy-800 ring-1 ring-inset ring-navy-100",
                d === today && "ring-2 ring-brand-500",
                sel && "!bg-navy-900 !text-white !no-underline ring-0",
              )}
            >
              {Number(d.slice(8))}
              {!past && special && h > 0 && h < value.hours && <span className={cn("text-[9px] leading-none", sel ? "text-white/80" : "text-amber-700")}>{h}h</span>}
              {booked[d] ? <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-sky-500" /> : null}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-navy-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-rose-100 ring-1 ring-rose-300" /> Day off
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-amber-100 ring-1 ring-amber-300" /> Short day
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-sky-500" /> Booked
        </span>
      </div>

      {picked && (
        <div className="mt-4 rounded-2xl bg-navy-50 p-4">
          <p className="font-semibold text-navy-900">
            {dayLabel(picked, today) === "Today" || dayLabel(picked, today) === "Tomorrow" ? `${dayLabel(picked, today)} · ` : ""}
            {new Date(`${picked}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}
          </p>
          {booked[picked] ? <p className="text-xs text-sky-700">{booked[picked]} booking{booked[picked] === 1 ? "" : "s"} on this day</p> : null}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(
              [
                ["full", `Full day · ${value.hours}h`, () => setDay(picked, value.hours)],
                ["short", "Short day", () => setDay(picked, shorts.includes(ph) ? ph : (shorts[1] ?? shorts[0] ?? 1))],
                ["off", "Day off", () => setDay(picked, 0)],
              ] as const
            ).map(([k, label, act]) => (
              <button
                key={k}
                type="button"
                onClick={act}
                className={cn(
                  "rounded-xl border-2 px-2 py-2.5 text-xs font-bold transition",
                  mode === k
                    ? k === "off"
                      ? "border-rose-500 bg-rose-500 text-white"
                      : k === "short"
                        ? "border-amber-500 bg-amber-500 text-white"
                        : "border-brand-500 bg-brand-500 text-white"
                    : "border-navy-100 bg-white text-navy-700",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          {mode === "short" && shorts.length > 0 && (
            <div className="mt-3">
              <p className="mb-1.5 text-xs font-semibold text-navy-500">How many hours that day?</p>
              <div className="flex flex-wrap gap-2">
                {shorts.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setDay(picked, h)}
                    className={cn("min-w-[3rem] rounded-full border-2 px-3 py-1.5 text-sm font-bold", ph === h ? "border-amber-500 bg-amber-500 text-white" : "border-navy-100 bg-white text-navy-700")}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
