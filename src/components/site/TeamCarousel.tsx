"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useSiteContent } from "@/components/content/SiteContentProvider";
import { cn } from "@/lib/utils";

const DURATION = 5000;
const pad = (n: number) => String(n).padStart(2, "0");

/** Home page: MD Group team, one member at a time (auto-advancing). */
export function TeamCarousel() {
  const team = useSiteContent().team;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [cycle, setCycle] = useState(0); // restarts the progress bar
  const paused = hovered || stopped;
  const count = team.length;

  const go = useCallback(
    (i: number) => {
      if (count) setIndex(((i % count) + count) % count);
      setCycle((c) => c + 1);
    },
    [count],
  );

  useEffect(() => {
    if (paused || count < 2) return;
    const t = window.setTimeout(() => go(index + 1), DURATION);
    return () => window.clearTimeout(t);
  }, [index, paused, cycle, go]);

  const member = team[index] ?? team[0];
  if (!member) return null;

  return (
    <section
      id="team"
      aria-roledescription="carousel"
      aria-label="MD Group team"
      className="relative isolate overflow-hidden bg-navy-950 py-16 text-white md:py-20"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
    >
      <div aria-hidden="true" className="blueprint-grid absolute inset-0 -z-10 opacity-40" />
      <div aria-hidden="true" className="absolute -left-32 top-1/3 -z-10 h-96 w-96 rounded-full bg-brand-500/20 blur-[120px]" />
      <div aria-hidden="true" className="absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-navy-500/30 blur-[120px]" />

      <div className="container">
        <div className="flex flex-col gap-4 border-t border-dashed border-white/15 pt-8 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow border-white/20 bg-white/10 text-brand-200">Founding members &amp; working team</span>
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
              Meet the people behind <span className="text-gradient">MD Group</span>
            </h2>
          </div>
          <p className="max-w-md text-sm text-navy-200 md:text-right">
            Architects, engineers and project managers who plan, design and build every MD Group project in Tripura.
          </p>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[minmax(0,400px)_1fr] lg:gap-16">
          {/* photo stage */}
          <div className="relative mx-auto w-full max-w-[400px]">
            <div aria-hidden="true" className="absolute inset-0 translate-x-4 translate-y-4 rotate-3 rounded-[2rem] border-2 border-brand-400/40" />
            <div aria-hidden="true" className="absolute inset-0 -rotate-2 rounded-[2rem] bg-white/5" />
            <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] bg-navy-800 shadow-2xl ring-1 ring-white/10">
              {team.map((m, i) => (
                <div
                  key={m.slug}
                  className={cn("absolute inset-0 transition-opacity duration-700", i === index ? "z-10 opacity-100" : "opacity-0")}
                  aria-hidden={i !== index}
                >
                  <Image
                    src={m.photo}
                    alt={`${m.name}, ${m.role} at MD Group`}
                    fill
                    sizes="(min-width: 1024px) 400px, 90vw"
                    priority={i === 0}
                    className={cn("object-cover", i === index && "animate-photo-in")}
                  />
                </div>
              ))}
              <span className="absolute left-4 top-4 z-20 rounded-full bg-navy-950/70 px-3 py-1 font-mono text-xs font-bold backdrop-blur">
                {pad(index + 1)} / {pad(count)}
              </span>
            </div>
          </div>

          {/* details */}
          <div>
            {/* story-style progress */}
            <div className="flex gap-2" role="tablist" aria-label="Choose team member">
              {team.map((m, i) => (
                <button
                  key={m.slug}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`${m.name}, ${m.role}`}
                  onClick={() => go(i)}
                  className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"
                >
                  <span
                    key={i === index ? `${cycle}-${paused}` : undefined}
                    className={cn(
                      "absolute inset-0 origin-left rounded-full bg-gradient-to-r from-brand-300 to-brand-500",
                      i < index ? "scale-x-100" : i === index ? (paused ? "scale-x-100" : "animate-[progress_5s_linear_both]") : "scale-x-0",
                    )}
                  />
                </button>
              ))}
            </div>

            <div key={member.slug} className="mt-8 min-h-[13rem] animate-fade-up" aria-live="polite">
              <span className="inline-flex items-center rounded-full border border-brand-400/40 bg-brand-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-200">
                {member.role}
              </span>
              <h3 className="mt-4 font-display text-3xl font-extrabold leading-tight md:text-5xl">{member.name}</h3>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-navy-200">{member.bio}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => go(index - 1)} aria-label="Previous team member" className="grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-white/5 transition hover:border-brand-400 hover:bg-brand-500">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => go(index + 1)} aria-label="Next team member" className="grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-white/5 transition hover:border-brand-400 hover:bg-brand-500">
                <ChevronRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setStopped((s) => !s)}
                aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
                className="grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-white/5 transition hover:bg-white/15"
              >
                {stopped ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            </div>

            {/* thumbnails */}
            <ul className="mt-8 grid grid-cols-5 gap-2 sm:gap-3">
              {team.map((m, i) => (
                <li key={m.slug}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show ${m.name}`}
                    className={cn(
                      "group block w-full overflow-hidden rounded-2xl border-2 text-left transition",
                      i === index ? "border-brand-400 shadow-glow" : "border-white/10 opacity-60 hover:opacity-100",
                    )}
                  >
                    <span className="relative block aspect-square bg-navy-800">
                      <Image src={m.photo} alt="" fill sizes="96px" className="object-cover object-top" />
                    </span>
                    <span className="hidden truncate bg-navy-900 px-2 py-1.5 text-[11px] font-semibold text-navy-100 sm:block">{m.role}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
