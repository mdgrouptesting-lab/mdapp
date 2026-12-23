"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSiteContent } from "@/components/content/SiteContentProvider";
import { cn } from "@/lib/utils";

const DURATION = 4000;

/** App home: MD Group team as a swipeable carousel that advances one member at a time. */
export function AppTeam() {
  const team = useSiteContent().team;
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const holdUntil = useRef(0);
  const current = useRef(0);
  current.current = index;

  // keep the dots in sync with the card in view
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setIndex(Number((e.target as HTMLElement).dataset.i));
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll<HTMLElement>("[data-i]").forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [team]);

  const scrollTo = (i: number) => {
    const el = scroller.current;
    const card = el?.querySelector<HTMLElement>(`[data-i="${i}"]`);
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft - 16, behavior: "smooth" });
  };

  // auto-advance; pauses for a while after the user touches the carousel
  useEffect(() => {
    const t = window.setInterval(() => {
      if (Date.now() < holdUntil.current || document.hidden) return;
      const el = scroller.current;
      if (!el || el.getBoundingClientRect().bottom < 0) return;
      if (team.length < 2) return;
      const next = (current.current + 1) % team.length;
      scrollTo(next);
      setIndex(next);
    }, DURATION);
    return () => window.clearInterval(t);
  }, [team.length]);

  const hold = () => {
    holdUntil.current = Date.now() + 8000;
  };

  return (
    <section className="pt-6" aria-label="MD Group team">
      <div className="flex items-end justify-between px-4">
        <div>
          <h3 className="text-lg font-medium text-navy-900">Meet our team</h3>
          <p className="text-sm text-navy-500">Founding members &amp; working team</p>
        </div>
        <div className="flex gap-1.5 pb-1.5" aria-hidden="true">
          {team.map((m, i) => (
            <span key={m.slug} className={cn("h-1.5 rounded-full transition-all", i === index ? "w-5 bg-brand-500" : "w-1.5 bg-navy-200")} />
          ))}
        </div>
      </div>
      <div
        ref={scroller}
        onPointerDown={hold}
        onTouchStart={hold}
        className="mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {team.map((m, i) => (
          <article key={m.slug} data-i={i} className="relative w-[72%] max-w-[18rem] shrink-0 snap-start overflow-hidden rounded-3xl bg-navy-900 text-white shadow-[0_1px_3px_rgba(13,27,56,.25)]">
            <div className="relative aspect-[3/4]">
              <Image src={m.photo} alt={`${m.name}, ${m.role}`} fill sizes="(max-width: 640px) 72vw, 288px" className="object-cover" />
            </div>
            <div className="relative px-4 pb-4 pt-3">
              <span aria-hidden="true" className="hazard absolute inset-x-0 top-0 h-1" />
              <p className="truncate text-base font-medium">{m.name}</p>
              <p className="text-sm text-brand-300">{m.role}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
