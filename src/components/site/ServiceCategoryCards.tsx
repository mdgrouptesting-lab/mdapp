"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { serviceCategories } from "@/lib/services";
import { cn } from "@/lib/utils";

export function ServiceCategoryCards() {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  return (
    <div className="mt-14 grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-5">
      {serviceCategories.map((category, i) => {
        const isOpen = openCategory === category.slug;
        const triggerId = `service-category-${category.slug}`;
        const panelId = `service-subsections-${category.slug}`;

        return (
          <Reveal key={category.slug} delay={(i % 5) * 80} className="relative z-0 hover:z-20 focus-within:z-20">
            <article
              className="group relative rounded-3xl border border-navy-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse" && window.matchMedia("(min-width: 1024px)").matches) {
                  setOpenCategory(category.slug);
                }
              }}
              onPointerLeave={(event) => {
                if (
                  event.pointerType === "mouse" &&
                  window.matchMedia("(min-width: 1024px)").matches &&
                  !event.currentTarget.contains(document.activeElement)
                ) {
                  setOpenCategory((current) => current === category.slug ? null : current);
                }
              }}
              onFocus={() => {
                if (window.matchMedia("(min-width: 1024px)").matches) setOpenCategory(category.slug);
              }}
              onBlur={(event) => {
                if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                  setOpenCategory(null);
                }
              }}
            >
              <button
                id={triggerId}
                type="button"
                aria-controls={panelId}
                aria-expanded={isOpen}
                onClick={() => setOpenCategory((current) => {
                  if (window.matchMedia("(min-width: 1024px)").matches) return category.slug;
                  return current === category.slug ? null : category.slug;
                })}
                className="flex min-h-56 w-full flex-col p-6 text-left"
              >
                <span className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${category.accent} text-white shadow-lg`}>
                  <ServiceIcon name={category.icon} className="h-7 w-7" />
                </span>
                <span className="mt-5 font-display text-xl font-bold">{category.title}</span>
                <span className="mt-2 flex-1 text-sm leading-relaxed text-navy-500">{category.short}</span>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-600">
                  Explore services
                  <ChevronDown aria-hidden="true" className={cn("h-4 w-4 transition", isOpen && "rotate-180")} />
                </span>
              </button>
              <div
                id={panelId}
                aria-labelledby={triggerId}
                className={cn(
                  "hidden border-t border-navy-100 px-4 py-3 lg:absolute lg:left-0 lg:right-0 lg:top-full lg:z-30 lg:block lg:max-h-80 lg:overflow-y-auto lg:rounded-2xl lg:border lg:bg-white lg:shadow-card lg:invisible lg:-translate-y-2 lg:opacity-0 lg:transition-all lg:duration-200 lg:group-hover:visible lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:visible lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100",
                  isOpen && "max-lg:block lg:visible lg:translate-y-0 lg:opacity-100",
                )}
              >
                <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-brand-600">{category.title} services</p>
                <ul className="grid gap-1">
                  {category.subsections.map((subsection) => (
                    <li key={subsection.slug}>
                      <Link href={`/booking?service=${subsection.slug}`} className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-navy-700 transition hover:bg-navy-50 hover:text-brand-600">
                        {subsection.title}
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
