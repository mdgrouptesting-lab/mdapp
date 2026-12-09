"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, HardHat } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { serviceCategories } from "@/lib/services";
import { cn } from "@/lib/utils";

const DESKTOP = "(min-width: 1024px)";
const isDesktop = () => window.matchMedia(DESKTOP).matches;

/** Alternating theme tones: deep blueprint navy and safety orange. */
const tones = {
  navy: {
    face: "from-navy-500 via-navy-700 to-navy-900 shadow-[0_24px_50px_-22px_rgba(47,87,166,.85)]",
    chip: "bg-brand-100 text-brand-800",
  },
  brand: {
    face: "from-brand-600 via-brand-700 to-brand-800 shadow-[0_24px_50px_-22px_rgba(249,130,7,.75)]",
    chip: "bg-white text-brand-700",
  },
} as const;

const hazardStripe = "bg-[repeating-linear-gradient(135deg,#ffa220_0_10px,#0d1b38_10px_20px)]";
const pad = (n: number) => String(n).padStart(2, "0");

export function ServiceCategoryCards() {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  return (
    <div className="mt-14 grid items-start gap-5 lg:items-stretch sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {serviceCategories.map((category, i) => {
        const tone = i % 2 === 0 ? tones.navy : tones.brand;
        const isOpen = openCategory === category.slug;
        const triggerId = `service-category-${category.slug}`;
        const panelId = `service-subsections-${category.slug}`;
        const count = category.subsections.length;
        const preview = category.subsections.slice(0, 2);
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
              {/* card face */}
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
                  "relative isolate flex min-h-[21rem] w-full flex-col lg:h-full overflow-hidden rounded-[1.75rem] bg-gradient-to-br p-5 pt-6 text-left text-white ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300",
                  tone.face,
                )}
              >
                {/* construction details: hazard tape, blueprint grid, glow, watermark */}
                <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1.5", hazardStripe)} />
                <span aria-hidden="true" className="blueprint-grid absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(160deg,transparent_25%,black_100%)]" />
                <span aria-hidden="true" className="absolute -left-10 -top-10 -z-10 h-40 w-40 rounded-full bg-white/15 blur-3xl" />
                <ServiceIcon
                  aria-hidden="true"
                  strokeWidth={1.25}
                  name={category.icon}
                  className="absolute -bottom-8 -right-8 -z-10 h-44 w-44 -rotate-12 text-white/10 transition duration-500 group-hover:rotate-0 group-hover:scale-110"
                />

                <span className="flex items-start justify-between gap-3">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/25 bg-white/15 shadow-lg backdrop-blur">
                    <ServiceIcon name={category.icon} className="h-7 w-7" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-2.5 py-1 text-[11px] font-bold backdrop-blur">
                    <HardHat aria-hidden="true" className="h-3.5 w-3.5" />
                    {count} {count === 1 ? "service" : "services"}
                  </span>
                </span>

                <span className="mt-5 font-display text-[1.65rem] font-extrabold leading-tight">{category.title}</span>
                <span className="mt-1.5 line-clamp-2 text-sm font-medium leading-snug text-white/85">{category.short}</span>
                <span className="mt-2 font-mono text-[11px] uppercase tracking-wider text-white/60">
                  MD/{pad(i + 1)} · {category.slug.replace(/-/g, " ")}
                </span>

                <span className="mb-4 mt-4 grid gap-2">
                  {preview.map((sub, j) => (
                    <span key={sub.slug} className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 backdrop-blur-sm">
                      <span className="truncate text-[13px] font-semibold">{sub.title}</span>
                      <span className={cn("shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold", tone.chip)}>{pad(j + 1)}</span>
                    </span>
                  ))}
                </span>

                <span className="mt-auto flex items-center justify-between gap-2 border-t border-white/15 pt-4">
                  <span className="text-sm font-semibold">
                    {remaining > 0 ? `+${remaining} more · View all` : "View service"}
                  </span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/30 bg-white/15 transition group-hover:bg-white group-hover:text-navy-900">
                    <ArrowRight aria-hidden="true" className={cn("h-4 w-4 transition duration-300 lg:group-hover:rotate-90", isOpen && "rotate-90")} />
                  </span>
                </span>
              </button>

              {/* sub-services dropdown: hover on desktop, tap on mobile */}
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
                <div className="overflow-hidden rounded-2xl bg-white text-navy-900 shadow-2xl ring-1 ring-navy-100 lg:min-w-[15rem]">
                  <div aria-hidden="true" className={cn("h-1.5", hazardStripe)} />
                  <div className="flex items-center gap-3 border-b border-navy-100 px-4 py-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white">
                      <ServiceIcon name={category.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-sm font-bold">{category.title} services</span>
                      <span className="block text-xs text-navy-500">Pick one to book a site visit</span>
                    </span>
                  </div>
                  <ul className="grid max-h-80 gap-0.5 overflow-y-auto p-2">
                    {category.subsections.map((sub, j) => (
                      <li key={sub.slug}>
                        <Link
                          href={`/booking?service=${sub.slug}`}
                          className="group/item flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium text-navy-700 transition hover:bg-brand-50 hover:text-brand-700 focus-visible:bg-brand-50 focus-visible:outline-none"
                        >
                          <span className="shrink-0 rounded-md bg-navy-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-navy-500 transition group-hover/item:bg-brand-500 group-hover/item:text-white">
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
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
