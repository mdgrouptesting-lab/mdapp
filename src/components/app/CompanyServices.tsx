"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, X } from "lucide-react";
import { useSiteContent } from "@/components/content/SiteContentProvider";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * MD Group's own services (Surveying, Planning, Construction, Soil Testing, Interior) for customers.
 * Hover or tap a service to see its sub-services; tap a sub-service to request it. Not offered to workers.
 */
export function CompanyServices() {
  const { categories } = useSiteContent().services;
  const [open, setOpen] = useState("");
  const active = categories.find((c) => c.slug === open);
  if (!categories.length) return null;

  return (
    <section className="pt-6">
      <div className="flex items-end justify-between px-4">
        <div>
          <h2 className="text-lg font-semibold text-navy-900">MD Group services</h2>
          <p className="text-sm text-navy-500">Choose one to see everything it includes.</p>
        </div>
        <span className="font-mono text-xs font-bold text-navy-400">{categories.length} SERVICES</span>
      </div>
      <div className="mt-3 flex gap-3 overflow-x-auto px-4 pb-2 lg:grid lg:grid-cols-5">
        {categories.map((c, i) => {
          const on = c.slug === open;
          return (
            <button
              key={c.slug}
              type="button"
              data-ripple
              aria-expanded={on}
              aria-controls="company-sub-services"
              onMouseEnter={() => setOpen(c.slug)}
              onFocus={() => setOpen(c.slug)}
              onClick={() => setOpen(c.slug)}
              className={cn(
                "relative w-36 shrink-0 overflow-hidden rounded-3xl bg-gradient-to-br p-3.5 text-left text-white transition lg:w-auto",
                i % 2 ? "from-orange-500 to-orange-700" : "from-navy-600 to-navy-900",
                on ? "ring-4 ring-brand-300" : "ring-0",
              )}
            >
              <span aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-40" />
              <span className={cn("hex relative grid h-11 w-12 place-items-center", i % 2 ? "bg-navy-900 text-brand-300" : "bg-brand-500 text-white")}>
                <ServiceIcon name={c.icon} className="h-5 w-5" />
              </span>
              <span className="relative mt-3 block truncate text-[15px] font-bold">{c.title}</span>
              <span className="relative mt-0.5 flex items-center justify-between text-[11px] text-white/85">
                {c.subsections.length} services <ChevronDown className={cn("h-4 w-4 transition", on && "rotate-180")} />
              </span>
            </button>
          );
        })}
      </div>

      {active && (
        <div id="company-sub-services" className="mx-4 mt-2 rounded-3xl bg-white p-2 shadow-[0_1px_3px_rgba(13,27,56,.12)]">
          <div className="flex items-start gap-3 px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-navy-900">{active.title}</p>
              <p className="text-sm text-navy-500">{active.short}</p>
            </div>
            <button type="button" onClick={() => setOpen("")} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-navy-50">
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
            {active.subsections.map((s, i) => (
              <li key={s.slug}>
                <Link href={`/home/request?service=${encodeURIComponent(s.slug)}`} data-ripple className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-brand-50">
                  <span className="font-mono text-xs font-bold text-brand-600">{pad(i + 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-navy-900">{s.title}</span>
                    <span className="block truncate text-xs text-navy-500">{s.short}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-navy-400" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
