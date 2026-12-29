"use client";

import { Check, IndianRupee } from "lucide-react";
import { experienceOptions, radiusOptions, trades } from "@/lib/trades";
import { cn } from "@/lib/utils";
import { TradeBadge } from "./TradeArt";

/** Tap-to-select skill tiles (all home trades). */
export function SkillPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const toggle = (slug: string) => onChange(value.includes(slug) ? value.filter((x) => x !== slug) : [...value, slug]);
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {trades.map((t) => {
        const on = value.includes(t.slug);
        return (
          <button
            key={t.slug}
            type="button"
            onClick={() => toggle(t.slug)}
            aria-pressed={on}
            className={cn(
              "relative flex items-center gap-3 rounded-2xl border-2 p-2.5 pr-3 text-left transition active:scale-[.98]",
              on ? "border-brand-500 bg-brand-50 shadow-sm" : "border-navy-100 bg-white hover:border-navy-200",
            )}
          >
            <TradeBadge trade={t} className="h-11 w-11" />
            <span className="min-w-0 flex-1 text-sm font-semibold leading-tight text-navy-900">{t.title}</span>
            <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", on ? "border-brand-500 bg-brand-500 text-white" : "border-navy-200")}>
              {on && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function ExperiencePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {experienceOptions.map((x) => (
        <button
          key={x}
          type="button"
          onClick={() => onChange(x)}
          className={cn("rounded-full border px-3.5 py-2 text-sm font-medium transition", value === x ? "border-navy-900 bg-navy-900 text-white" : "border-navy-200 bg-white text-navy-700")}
        >
          {x}
        </button>
      ))}
    </div>
  );
}

export function RadiusPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {radiusOptions.map((km) => (
        <button
          key={km}
          type="button"
          onClick={() => onChange(km)}
          className={cn("rounded-xl border-2 py-2.5 text-center text-sm font-bold transition", value === km ? "border-brand-500 bg-brand-500 text-white" : "border-navy-100 bg-white text-navy-700")}
        >
          {km} km
        </button>
      ))}
    </div>
  );
}

/** Starting / visiting charge in ₹ — blank means "on inspection". */
export function ChargeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="relative">
        <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
        <input
          className="input pl-9"
          inputMode="numeric"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="e.g. 200"
        />
      </div>
      <p className="mt-1 text-xs text-navy-400">Shown to customers as your starting / visiting charge. Leave blank for “on inspection”.</p>
    </div>
  );
}
