"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { useSiteContent } from "@/components/content/SiteContentProvider";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** App-mode Services screen: M3 filter chips + grouped list. */
export function AppServices() {
  const serviceCategories = useSiteContent().services.categories;
  const [filter, setFilter] = useState<string>("all");
  const shown = filter === "all" ? serviceCategories : serviceCategories.filter((c) => c.slug === filter);

  const chips = [{ slug: "all", title: "All" }, ...serviceCategories.map(({ slug, title }) => ({ slug, title }))];

  return (
    <div className="pb-6">
      {/* filter chips — sticky under the top app bar */}
      <div className="sticky top-[calc(var(--app-bar-h)+var(--safe-top))] z-30 bg-[#f6f8fc]/95 py-3 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto overscroll-x-contain px-4">
          {chips.map((chip) => {
            const active = filter === chip.slug;
            return (
              <button
                key={chip.slug}
                type="button"
                data-ripple
                onClick={() => {
                  setFilter(chip.slug);
                  window.scrollTo({ top: 0 });
                }}
                className={cn(
                  "flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors",
                  active ? "border-transparent bg-brand-200 text-brand-900" : "border-navy-200 bg-white text-navy-700",
                )}
              >
                {active && <Check className="relative h-4 w-4" />}
                <span className="relative">{chip.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {shown.map((category) => {
        const ci = serviceCategories.indexOf(category);
        return (
          <section key={category.slug} className="px-2 pt-2">
            <div className="flex items-center gap-3 px-3 py-2">
              <span className={cn("hex grid h-10 w-11 shrink-0 place-items-center", ci % 2 === 0 ? "bg-navy-800 text-brand-300" : "bg-brand-500 text-white")}>
                <ServiceIcon name={category.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-base font-medium text-navy-900">{category.title}</h2>
                <p className="truncate text-xs text-navy-500">{category.short}</p>
              </div>
              <span className="shrink-0 rounded-full bg-navy-100 px-2 py-0.5 font-mono text-[11px] font-bold text-navy-700">{pad(category.subsections.length)}</span>
            </div>
            <ul className="overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(13,27,56,.12)]">
              {category.subsections.map((sub, i) => (
                <li key={sub.slug} className="border-b border-navy-50 last:border-b-0">
                  <Link href={`/home/request?service=${encodeURIComponent(sub.slug)}`} data-ripple className="flex items-center gap-4 px-4 py-3">
                    <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-50 font-mono text-xs font-bold text-navy-600">{pad(i + 1)}</span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block truncate text-base font-medium text-navy-900">{sub.title}</span>
                      <span className="mt-0.5 line-clamp-1 block text-sm text-navy-500">{sub.short}</span>
                    </span>
                    <ChevronRight className="relative h-5 w-5 shrink-0 text-navy-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
