"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Cog } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { useSiteContent } from "@/components/content/SiteContentProvider";
import { cn } from "@/lib/utils";

const DESKTOP = "(min-width: 1024px)";
const isDesktop = () => window.matchMedia(DESKTOP).matches;
const pad = (n: number) => String(n).padStart(2, "0");

/** Short "drawing type" code shown in each card's title block. */
const typeCode: Record<string, string> = {
  surveying: "SURVEY",
  planning: "DESIGN",
  construction: "BUILD",
  "soil-testing": "LAB TEST",
  interior: "FIT-OUT",
};

/** Alternating machine-paint finishes: blueprint-navy steel and safety-orange steel. */
const tones = {
  navy: {
    plate: "from-navy-600 via-navy-800 to-navy-950",
    nut: "from-brand-300 via-brand-500 to-brand-700",
    index: "text-brand-300",
    cta: "bg-brand-500 text-white",
  },
  brand: {
    plate: "from-brand-600 via-brand-700 to-brand-800",
    nut: "from-navy-500 via-navy-700 to-navy-950",
    index: "text-brand-100",
    cta: "bg-navy-950 text-brand-300",
  },
} as const;

const PREVIEW_COUNT = 3;

export function ServiceCategoryCards() {
  const serviceCategories = useSiteContent().services.categories;
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  return (
    <div className="mt-8 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:items-stretch xl:grid-cols-5">
      {serviceCategories.map((category, i) => {
        const tone = i % 2 === 0 ? tones.navy : tones.brand;
        const isOpen = openCategory === category.slug;
        const triggerId = `service-category-${category.slug}`;
        const panelId = `service-subsections-${category.slug}`;
        const count = category.subsections.length;
        const preview = category.subsections.slice(0, PREVIEW_COUNT);
        const remaining = count - preview.length;

        return (
          <Reveal key={category.slug} delay={(i % 5) * 80} className="relative z-0 hover:z-30 focus-within:z-30">
            <article
              className="group relative lg:h-full"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse" && isDesktop()) setOpenCategory(category.slug);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse" && isDesktop() && !event.currentTarget.contains(document.activeElement)) {
                  setOpenCategory((current) => (current === category.slug ? null : current));
                }
              }}
              onFocus={() => {
                if (isDesktop()) setOpenCategory(category.slug);
              }}
              onBlur={(event) => {
                if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                  setOpenCategory(null);
                }
              }}
            >
              {/* ---------- machine plate ---------- */}
              <div className="relative transition duration-300 [filter:drop-shadow(0_18px_24px_rgba(0,0,0,.45))] group-hover:-translate-y-1.5 lg:h-full">
                {/* 1px metal edge — turns orange on hover/focus */}
                <div className="chamfer bg-gradient-to-b from-white/35 via-white/10 to-white/5 p-px transition-colors duration-300 group-focus-within:from-brand-300 group-focus-within:via-brand-500/70 group-hover:from-brand-300 group-hover:via-brand-500/70 lg:h-full">
                  <button
                    id={triggerId}
                    type="button"
                    aria-controls={panelId}
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenCategory((current) => {
                        if (isDesktop()) return category.slug;
                        return current === category.slug ? null : category.slug;
                      })
                    }
                    className={cn(
                      "chamfer relative isolate flex w-full flex-col overflow-hidden bg-gradient-to-br px-6 pb-6 pt-7 text-left text-white focus-visible:outline-none lg:h-full",
                      tone.plate,
                    )}
                  >
                    {/* surface: brushed steel, blueprint grid, sheen */}
                    <span aria-hidden="true" className="brushed absolute inset-0 -z-10" />
                    <span aria-hidden="true" className="blueprint-grid absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(170deg,transparent_30%,black)]" />
                    <span aria-hidden="true" className="absolute -left-12 -top-12 -z-10 h-40 w-40 rounded-full bg-white/15 blur-3xl" />

                    {/* meshing gears — spin on hover */}
                    <Cog
                      aria-hidden="true"
                      strokeWidth={1.1}
                      className="absolute -bottom-14 -right-14 -z-10 h-48 w-48 text-white/[.08] group-hover:animate-[spin_14s_linear_infinite] motion-reduce:!animate-none"
                    />
                    <Cog
                      aria-hidden="true"
                      strokeWidth={1.3}
                      className="absolute bottom-[6.5rem] right-[3.2rem] -z-10 h-20 w-20 text-white/[.07] group-hover:animate-[spin_7s_linear_infinite_reverse] motion-reduce:!animate-none"
                    />

                    {/* hazard tape + corner rivets */}
                    <span aria-hidden="true" className="hazard absolute inset-x-0 top-0 h-2" />
                    <span aria-hidden="true" className="rivet left-2.5 top-3.5" />
                    <span aria-hidden="true" className="rivet right-2.5 top-3.5" />
                    <span aria-hidden="true" className="rivet bottom-2.5 left-2.5" />
                    <span aria-hidden="true" className="rivet bottom-2.5 right-2.5" />

                    {/* header: hex-nut icon + plate number */}
                    <span className="flex items-start justify-between gap-3">
                      <span
                        className={cn(
                          "hex grid h-[52px] w-[60px] shrink-0 place-items-center bg-gradient-to-br shadow-lg transition-transform duration-500 group-hover:rotate-[60deg] motion-reduce:!rotate-0",
                          tone.nut,
                        )}
                      >
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-navy-950/45 ring-2 ring-white/30 transition-transform duration-500 group-hover:-rotate-[60deg] motion-reduce:!rotate-0">
                          <ServiceIcon name={category.icon} className="h-[18px] w-[18px]" />
                        </span>
                      </span>
                      <span className="text-right font-mono leading-tight">
                        <span className="block text-[10px] tracking-widest text-white/55">PLATE NO.</span>
                        <span className="block text-sm font-bold">MD/{pad(i + 1)}</span>
                      </span>
                    </span>

                    {/* title + measuring tape */}
                    <span className="mt-4 font-display text-xl font-extrabold uppercase leading-tight tracking-wide">{category.title}</span>
                    <span aria-hidden="true" className="ruler-ticks mt-2 h-2.5 border-t border-white/40 opacity-80" />
                    <span className="mt-2 line-clamp-2 text-[13px] leading-snug text-white/80">{category.short}</span>

                    {/* parts list */}
                    <span className="chamfer-sm mb-4 mt-4 block bg-navy-950/40 py-1 shadow-[inset_0_2px_6px_rgba(0,0,0,.45)]">
                      {preview.map((sub, j) => (
                        <span key={sub.slug} className="flex items-center gap-2.5 border-b border-dashed border-white/10 px-3 py-1.5 last:border-b-0">
                          <span className={cn("shrink-0 font-mono text-[11px] font-bold", tone.index)}>{pad(j + 1)}</span>
                          <span className="truncate text-[13px] font-semibold">{sub.title}</span>
                        </span>
                      ))}
                      {remaining > 0 && (
                        <span className="flex items-center justify-between gap-2 px-3 py-1.5 font-mono text-[11px] font-bold text-white/65">
                          +{remaining} MORE
                          <ChevronDown aria-hidden="true" className={cn("h-3.5 w-3.5 transition lg:group-hover:rotate-180", isOpen && "rotate-180")} />
                        </span>
                      )}
                    </span>

                    {/* engineering title block */}
                    <span className="mt-auto grid grid-cols-[1fr_1fr_auto] border border-white/25 font-mono">
                      <span className="px-2.5 py-1.5">
                        <span className="block text-[9px] tracking-widest text-white/55">TYPE</span>
                        <span className="block truncate text-xs font-bold">{typeCode[category.slug] ?? category.slug.toUpperCase()}</span>
                      </span>
                      <span className="border-l border-white/25 px-2.5 py-1.5">
                        <span className="block text-[9px] tracking-widest text-white/55">ITEMS</span>
                        <span className="block text-xs font-bold">{pad(count)}</span>
                      </span>
                      <span className={cn("grid place-items-center border-l border-white/25 px-3", tone.cta)}>
                        <Cog aria-hidden="true" className="h-5 w-5 transition-transform duration-700 group-hover:rotate-180 motion-reduce:!rotate-0" />
                        <span className="sr-only">Show {category.title} services</span>
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              {/* ---------- spec-sheet dropdown: hover on desktop, tap on mobile ---------- */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className={cn(
                  "pt-3 lg:absolute lg:inset-x-0 lg:top-full lg:z-40 lg:invisible lg:-translate-y-2 lg:opacity-0 lg:transition-all lg:duration-200",
                  "lg:group-hover:visible lg:group-hover:translate-y-0 lg:group-hover:opacity-100",
                  "lg:group-focus-within:visible lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100",
                  isOpen ? "lg:visible lg:translate-y-0 lg:opacity-100" : "max-lg:hidden",
                )}
              >
                <div className="[filter:drop-shadow(0_22px_28px_rgba(0,0,0,.5))] lg:min-w-[15rem]">
                  <div className="chamfer bg-white text-navy-900">
                    <div aria-hidden="true" className="hazard h-2" />
                    <div className="brushed flex items-center gap-3 bg-navy-900 px-4 py-3 text-white">
                      <span className="hex grid h-8 w-9 shrink-0 place-items-center bg-gradient-to-br from-brand-300 to-brand-600">
                        <ServiceIcon name={category.icon} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-mono text-[10px] tracking-widest text-brand-300">SPEC SHEET · MD/{pad(i + 1)}</span>
                        <span className="block truncate font-display text-sm font-bold uppercase tracking-wide">{category.title}</span>
                      </span>
                    </div>
                    <ul className="graph-paper grid max-h-80 gap-0.5 overflow-y-auto p-2 pb-4">
                      {category.subsections.map((sub, j) => (
                        <li key={sub.slug}>
                          <Link
                            href={`/booking?service=${sub.slug}`}
                            className="group/item flex items-center gap-3 rounded-md px-2.5 py-2 text-sm font-semibold text-navy-700 transition hover:bg-brand-50 hover:text-brand-700 focus-visible:bg-brand-50 focus-visible:outline-none"
                          >
                            <span className="grid h-6 w-7 shrink-0 place-items-center border border-navy-200 bg-white font-mono text-[11px] font-bold text-navy-500 transition group-hover/item:border-brand-500 group-hover/item:bg-brand-500 group-hover/item:text-white">
                              {pad(j + 1)}
                            </span>
                            <span className="flex-1">{sub.title}</span>
                            <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 opacity-0 transition group-hover/item:opacity-100 group-focus-visible/item:opacity-100" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
