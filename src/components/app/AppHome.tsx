"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, ChevronRight, HardHat, MessageCircle, Phone, Search, TriangleAlert, X } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { AppBottomSheet } from "./AppBottomSheet";
import { AppTeam } from "./AppTeam";
import { pricing } from "@/lib/config";
import { useSiteContent, useSiteInfo } from "@/components/content/SiteContentProvider";
import type { ServiceCategory } from "@/lib/services";
import { cn } from "@/lib/utils";

export type AppPost = { slug: string; title: string; excerpt: string; coverImage?: string };

const pad = (n: number) => String(n).padStart(2, "0");
const tileTone = (i: number) => (i % 2 === 0 ? "bg-navy-800 text-brand-300" : "bg-brand-500 text-white");

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/** One row in a Material list. */
function ServiceRow({ index, title, subtitle, onSelect }: { index: number; title: string; subtitle?: string; onSelect: () => void }) {
  return (
    <button type="button" data-ripple onClick={onSelect} className="flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left">
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-100 font-mono text-xs font-bold text-navy-700">{pad(index)}</span>
      <span className="relative min-w-0 flex-1">
        <span className="block truncate text-base font-medium text-navy-900">{title}</span>
        {subtitle && <span className="mt-0.5 line-clamp-2 block text-sm leading-5 text-navy-500">{subtitle}</span>}
      </span>
      <ChevronRight className="relative h-5 w-5 shrink-0 text-navy-400" />
    </button>
  );
}

export function AppHome({ posts = [] }: { posts?: AppPost[] }) {
  const serviceCategories = useSiteContent().services.categories;
  const siteConfig = useSiteInfo();
  const router = useRouter();
  const { profile } = useAuth();
  const [query, setQuery] = useState("");
  const [sheet, setSheet] = useState<ServiceCategory | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return serviceCategories.flatMap((c) =>
      c.subsections
        .filter((s) => s.title.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) || s.short.toLowerCase().includes(q))
        .map((s) => ({ category: c, sub: s })),
    );
  }, [query, serviceCategories]);

  /** The open sheet owns a history entry (so Android back closes it). Pop it first, then navigate. */
  const navigateFromSheet = (href: string) => {
    if (window.history.state?.mdSheet) {
      window.addEventListener("popstate", () => router.push(href), { once: true });
      window.history.back();
    } else router.push(href);
  };

  const popular = serviceCategories.map((c) => ({ category: c, sub: c.subsections[0] })).filter((x) => x.sub);
  const firstName = profile?.name?.trim().split(/\s+/)[0];

  const quick = [
    { label: "Call", Icon: Phone, href: siteConfig.phoneHref, external: true, tone: "bg-brand-100 text-brand-800" },
    { label: "WhatsApp", Icon: MessageCircle, href: siteConfig.whatsapp, external: true, tone: "bg-emerald-100 text-emerald-800" },
    { label: "Book visit", Icon: CalendarCheck, href: "/booking", tone: "bg-navy-100 text-navy-800" },
    { label: "Report issue", Icon: TriangleAlert, href: "/dashboard/client/new-request", tone: "bg-rose-100 text-rose-800" },
  ];

  return (
    <div className="pb-6">
      {/* ---------- header: greeting + search ---------- */}
      <section className="relative overflow-hidden rounded-b-[28px] bg-navy-900 px-4 pb-6 pt-2 text-white">
        <div aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-50" />
        <div aria-hidden="true" className="hazard absolute inset-x-0 bottom-0 h-1 opacity-80" />
        <div className="relative">
          <p className="text-sm text-navy-200">{greeting()}{firstName ? `, ${firstName}` : ""} 👷</p>
          <h2 className="mt-1 text-2xl font-medium leading-8">What are we building today?</h2>
          <label className="mt-4 flex h-14 items-center gap-3 rounded-full bg-white px-4 text-navy-900 shadow-[0_1px_3px_rgba(0,0,0,.25)]">
            <Search className="h-5 w-5 shrink-0 text-navy-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services"
              enterKeyHint="search"
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-navy-400 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="grid h-10 w-10 shrink-0 place-items-center rounded-full">
                <X className="h-5 w-5 text-navy-500" />
              </button>
            )}
          </label>
        </div>
      </section>

      {query.trim() ? (
        /* ---------- search results ---------- */
        <section className="px-2 pt-3">
          <p className="px-4 pb-1 text-sm font-medium text-navy-500">
            {results.length} {results.length === 1 ? "result" : "results"}
          </p>
          {results.length ? (
            results.map(({ category, sub }, i) => (
              <ServiceRow key={sub.slug} index={i + 1} title={sub.title} subtitle={category.title} onSelect={() => router.push(`/booking?service=${sub.slug}`)} />
            ))
          ) : (
            <div className="px-6 py-12 text-center">
              <Search className="mx-auto h-10 w-10 text-navy-300" />
              <p className="mt-3 text-base font-medium text-navy-800">No services found</p>
              <p className="mt-1 text-sm text-navy-500">Try another word, or call us and we&apos;ll help.</p>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* ---------- quick actions ---------- */}
          <section className="grid grid-cols-4 gap-1 px-2 pt-5">
            {quick.map(({ label, Icon, href, external, tone }) => {
              const inner = (
                <>
                  <span className={cn("relative grid h-14 w-14 place-items-center rounded-2xl", tone)}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="relative max-w-full truncate text-xs font-medium text-navy-800">{label}</span>
                </>
              );
              const cls = "flex min-w-0 flex-col items-center gap-2 rounded-2xl py-2";
              return external ? (
                <a key={label} href={href} data-ripple className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {inner}
                </a>
              ) : (
                <Link key={label} href={href} data-ripple className={cls}>
                  {inner}
                </Link>
              );
            })}
          </section>

          {/* ---------- team carousel ---------- */}
          <AppTeam />

          {/* ---------- service categories ---------- */}
          <section className="px-4 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-navy-900">Our services</h3>
              <Link href="/services" className="-mr-2 rounded-full px-3 py-1.5 text-sm font-medium text-brand-700" data-ripple>
                See all
              </Link>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {serviceCategories.map((c, i) => (
                <button
                  key={c.slug}
                  type="button"
                  data-ripple
                  onClick={() => setSheet(c)}
                  className="flex min-w-0 flex-col items-center gap-2 rounded-2xl bg-white px-1 pb-3 pt-3.5 shadow-[0_1px_2px_rgba(13,27,56,.12)]"
                >
                  <span className={cn("hex relative grid h-12 w-[54px] place-items-center", tileTone(i))}>
                    <ServiceIcon name={c.icon} className="h-6 w-6" />
                  </span>
                  <span className="relative w-full truncate text-center text-xs font-medium leading-4 tracking-tight text-navy-900 min-[360px]:text-[13px] min-[360px]:tracking-normal">{c.title}</span>
                  <span className="relative -mt-1 text-[11px] text-navy-500">{c.subsections.length} services</span>
                </button>
              ))}
              <Link
                href="/services"
                data-ripple
                className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-navy-200 px-1.5 py-3"
              >
                <span className="relative grid h-12 w-12 place-items-center rounded-full bg-navy-100 text-navy-700">
                  <ChevronRight className="h-6 w-6" />
                </span>
                <span className="relative text-[13px] font-medium text-navy-900">View all</span>
              </Link>
            </div>
          </section>

          {/* ---------- popular carousel ---------- */}
          <section className="pt-6">
            <h3 className="px-4 text-lg font-medium text-navy-900">Popular right now</h3>
            <div className="mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain px-4 pb-1">
              {popular.map(({ category, sub }, i) => (
                <Link
                  key={sub.slug}
                  href={`/booking?service=${sub.slug}`}
                  data-ripple
                  className={cn(
                    "relative flex w-[15.5rem] shrink-0 snap-start flex-col overflow-hidden rounded-3xl p-4 pt-5 text-white",
                    i % 2 === 0 ? "bg-gradient-to-br from-navy-600 to-navy-900" : "bg-gradient-to-br from-brand-600 to-brand-800",
                  )}
                >
                  <span aria-hidden="true" className="hazard absolute inset-x-0 top-0 h-1.5" />
                  <span aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-40" />
                  <span className="relative flex items-center gap-2 text-xs font-medium text-white/75">
                    <ServiceIcon name={category.icon} className="h-4 w-4" /> {category.title}
                  </span>
                  <span className="relative mt-2 line-clamp-1 text-lg font-medium">{sub.title}</span>
                  <span className="relative mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-white/80">{sub.short}</span>
                  <span className="relative mt-3 inline-flex h-9 w-fit items-center rounded-full bg-white px-4 text-sm font-medium text-navy-900">Book now</span>
                </Link>
              ))}
            </div>
          </section>

          {/* ---------- membership cards ---------- */}
          <section className="grid gap-3 px-4 pt-6 sm:grid-cols-2">
            <Link href="/membership" data-ripple className="flex items-center gap-4 rounded-3xl bg-brand-100 p-4">
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-500 text-white">
                <CalendarCheck className="h-6 w-6" />
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block text-base font-medium text-brand-900">Client membership</span>
                <span className="block text-sm text-brand-800">
                  ₹{pricing.client.amount} · {pricing.client.period}
                </span>
              </span>
              <ChevronRight className="relative h-5 w-5 shrink-0 text-brand-800" />
            </Link>
            <Link href="/register/worker" data-ripple className="flex items-center gap-4 rounded-3xl bg-navy-100 p-4">
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-navy-800 text-brand-300">
                <HardHat className="h-6 w-6" />
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block text-base font-medium text-navy-900">Skilled worker?</span>
                <span className="block text-sm text-navy-600">Join MD Group and get jobs</span>
              </span>
              <ChevronRight className="relative h-5 w-5 shrink-0 text-navy-600" />
            </Link>
          </section>

          {/* ---------- trust stats ---------- */}
          <section className="grid grid-cols-2 gap-3 px-4 pt-6 sm:grid-cols-4">
            {siteConfig.stats.map((s, i) => (
              <div key={`${i}-${s.label}`} className="rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(13,27,56,.12)]">
                <p className="text-2xl font-medium text-navy-900">
                  {s.prefix}
                  {s.value}
                  <span className="text-brand-600">{s.suffix}</span>
                </p>
                <p className="mt-0.5 text-xs text-navy-500">{s.label}</p>
              </div>
            ))}
          </section>

          {/* ---------- latest updates ---------- */}
          {posts.length > 0 && (
            <section className="px-2 pt-6">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-lg font-medium text-navy-900">Latest updates</h3>
                <Link href="/blog" className="rounded-full px-3 py-1.5 text-sm font-medium text-brand-700" data-ripple>
                  See all
                </Link>
              </div>
              <div className="mt-1">
                {posts.map((p) => (
                  <Link key={p.slug} href={`/blog/${p.slug}`} data-ripple className="flex items-center gap-4 rounded-2xl px-2 py-3">
                    <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-navy-100">
                      {p.coverImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.coverImage} alt="" className="h-full w-full object-cover" loading="lazy" />
                      )}
                    </span>
                    <span className="relative min-w-0 flex-1">
                      <span className="line-clamp-2 block text-base font-medium leading-5 text-navy-900">{p.title}</span>
                      <span className="mt-1 line-clamp-1 block text-sm text-navy-500">{p.excerpt}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* ---------- category bottom sheet ---------- */}
      <AppBottomSheet
        open={!!sheet}
        onClose={() => setSheet(null)}
        title={
          sheet && (
            <div className="flex items-center gap-3">
              <span className={cn("hex grid h-11 w-12 shrink-0 place-items-center", tileTone(serviceCategories.indexOf(sheet)))}>
                <ServiceIcon name={sheet.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[22px] font-normal leading-7 text-navy-900">{sheet.title}</p>
                <p className="text-sm text-navy-500">{sheet.subsections.length} services · tap one to book</p>
              </div>
            </div>
          )
        }
      >
        {sheet?.subsections.map((sub, i) => (
          <ServiceRow key={sub.slug} index={i + 1} title={sub.title} subtitle={sub.short} onSelect={() => navigateFromSheet(`/booking?service=${sub.slug}`)} />
        ))}
      </AppBottomSheet>
    </div>
  );
}
