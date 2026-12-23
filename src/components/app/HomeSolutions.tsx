"use client";

import Link from "next/link";
import { ArrowUpRight, MessageCircle, Phone, ShieldCheck, Sparkles, Timer } from "lucide-react";
import { useSiteInfo } from "@/components/content/SiteContentProvider";
import { TradeTileArt } from "@/components/trades/TradeArt";
import { trades } from "@/lib/trades";

/** Web app: "Need help with home solutions" — 10 illustrated trade tiles. */
export function HomeSolutions() {
  const info = useSiteInfo();

  return (
    <div className="pb-8">
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden rounded-b-[32px] bg-navy-950 px-5 pb-7 pt-4 text-white">
        <span aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-50" />
        <span aria-hidden="true" className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-500/35 blur-3xl" />
        <span aria-hidden="true" className="absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-sky-500/25 blur-3xl" />
        {/* house line drawing */}
        <svg aria-hidden="true" viewBox="0 0 120 100" className="absolute -right-2 bottom-3 h-28 w-32 text-white/15">
          <path d="M10 50 60 12l50 38M22 42v50h76V42" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          <path d="M50 92V64h20v28M30 56h12v12H30zM78 56h12v12H78z" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-200 ring-1 ring-white/15">
            <Sparkles className="h-3.5 w-3.5" /> Home solutions
          </span>
          <h1 className="mt-3 max-w-[16rem] text-[1.7rem] font-semibold leading-tight">What needs fixing at home?</h1>
          <p className="mt-1.5 max-w-[17rem] text-sm text-navy-200">Pick a service — a verified MD Group worker will come to you.</p>
          <div className="mt-5 flex gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 ring-1 ring-white/10">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> Verified workers
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 ring-1 ring-white/10">
              <Timer className="h-3.5 w-3.5 text-brand-300" /> Quick call back
            </span>
          </div>
        </div>
      </section>

      {/* ---------- 10 trade tiles ---------- */}
      <section className="px-4 pt-6">
        <div className="flex items-end justify-between">
          <h2 className="text-lg font-semibold text-navy-900">Choose a service</h2>
          <span className="font-mono text-xs font-bold text-navy-400">{trades.length} SERVICES</span>
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {trades.map((t, i) => (
            <li key={t.slug}>
              <Link
                href={`/home/request?trade=${t.slug}`}
                data-ripple
                className="group relative isolate flex aspect-[1/1.08] flex-col overflow-hidden rounded-[26px] p-3.5 text-white shadow-[0_10px_24px_-12px_rgba(13,27,56,.55)] transition-transform duration-200 active:scale-[.97]"
              >
                <TradeTileArt trade={t} index={i} />
                <span className="relative mt-auto">
                  <span className="block text-[15px] font-bold leading-tight drop-shadow-sm">{t.title}</span>
                  <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-white/85">{t.short}</span>
                </span>
                <span className="absolute bottom-3 right-3 grid h-7 w-7 place-items-center rounded-full bg-white/25 opacity-0 ring-1 ring-white/40 transition group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- help strip ---------- */}
      <section className="mx-4 mt-6 flex items-center gap-3 rounded-3xl bg-white p-4 shadow-[0_1px_3px_rgba(13,27,56,.12)]">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-navy-900">Not sure what you need?</p>
          <p className="text-sm text-navy-500">Talk to us — we&apos;ll guide you.</p>
        </div>
        {info.whatsapp && (
          <a href={info.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" data-ripple className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
            <MessageCircle className="h-5 w-5" />
          </a>
        )}
        {info.phoneHref && (
          <a href={info.phoneHref} aria-label="Call" data-ripple className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-800">
            <Phone className="h-5 w-5" />
          </a>
        )}
      </section>
    </div>
  );
}
