"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { useAuth } from "@/components/auth/AuthProvider";
import { siteConfig } from "@/lib/config";

/** Worker: hard hat over crossed hammer & spanner, with a ₹ "earn" badge. */
function WorkGraphic() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
      {/* crane in the background */}
      <g stroke="#fff" strokeOpacity=".22" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M44 168V44h96" />
        <path d="M44 60l16-16M60 44v124M44 92l16-16M44 124l16-16" />
        <path d="M120 44v26" />
      </g>
      <rect x="112" y="70" width="16" height="10" rx="2" fill="#fff" fillOpacity=".3" />
      {/* hammer */}
      <g transform="rotate(-38 100 128)">
        <rect x="95" y="96" width="10" height="70" rx="5" fill="#7a3a06" />
        <rect x="80" y="88" width="40" height="16" rx="4" fill="#1e2d4f" />
        <rect x="80" y="88" width="12" height="16" rx="3" fill="#33456c" />
      </g>
      {/* spanner */}
      <g transform="rotate(38 100 128)">
        <rect x="95" y="100" width="10" height="64" rx="5" fill="#d6dbe6" />
        <path d="M88 92a14 14 0 1 0 24 0l-6 7h-12z" fill="#d6dbe6" />
      </g>
      {/* hard hat */}
      <path d="M52 112c0-30 21-52 48-52s48 22 48 52z" fill="#ffc35a" />
      <path d="M52 112c0-30 21-52 48-52 6 0 11 1 16 3-22 6-38 26-40 49z" fill="#fff" fillOpacity=".35" />
      <rect x="93" y="58" width="14" height="52" rx="7" fill="#ffd98f" />
      <rect x="38" y="108" width="124" height="16" rx="8" fill="#1e2d4f" />
      <rect x="38" y="108" width="124" height="6" rx="3" fill="#33456c" />
      {/* ₹ badge */}
      <circle cx="152" cy="154" r="24" fill="#fff" />
      <circle cx="152" cy="154" r="24" fill="none" stroke="#1e2d4f" strokeOpacity=".12" strokeWidth="6" />
      <text x="152" y="164" textAnchor="middle" fontSize="28" fontWeight="800" fill="#1e2d4f" fontFamily="system-ui, sans-serif">
        ₹
      </text>
    </svg>
  );
}

/** Home solutions: house with an orange roof and a spanner + tick badge. */
function HomeGraphic() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
      {/* ground + tree */}
      <ellipse cx="100" cy="166" rx="74" ry="8" fill="#fff" fillOpacity=".08" />
      <circle cx="160" cy="118" r="16" fill="#34d399" fillOpacity=".55" />
      <rect x="157" y="126" width="6" height="40" rx="3" fill="#fff" fillOpacity=".25" />
      {/* chimney */}
      <rect x="122" y="52" width="14" height="30" rx="2" fill="#c2560a" />
      {/* house body */}
      <rect x="52" y="94" width="96" height="72" rx="4" fill="#f4f6fb" />
      <rect x="52" y="94" width="96" height="10" fill="#dfe4ee" />
      {/* roof */}
      <path d="M38 102L100 48l62 54" fill="none" stroke="#f98207" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M100 48l62 54" fill="none" stroke="#ffbb4a" strokeWidth="5" strokeLinecap="round" strokeOpacity=".7" />
      {/* door + windows */}
      <rect x="88" y="124" width="24" height="42" rx="3" fill="#1e2d4f" />
      <circle cx="106" cy="146" r="2" fill="#ffc35a" />
      <rect x="62" y="114" width="18" height="18" rx="2" fill="#7dd3fc" />
      <rect x="120" y="114" width="18" height="18" rx="2" fill="#7dd3fc" />
      <path d="M71 114v18M62 123h18M129 114v18M120 123h18" stroke="#f4f6fb" strokeWidth="2" />
      {/* spanner + tick badge */}
      <circle cx="56" cy="62" r="24" fill="#fff" />
      <g transform="rotate(45 56 62)">
        <rect x="52" y="54" width="8" height="26" rx="4" fill="#1e2d4f" />
        <path d="M47 50a10 10 0 1 0 18 0l-5 5h-8z" fill="#1e2d4f" />
      </g>
      <circle cx="72" cy="80" r="10" fill="#10b981" stroke="#fff" strokeWidth="3" />
      <path d="M67 80l3.5 3.5L77 77" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** which side of the app was picked on the start screen (used by the sign-in screen) */
export const SIDE_KEY = "md-side";
const rememberSide = (side: "worker" | "client") => {
  try {
    window.localStorage?.setItem(SIDE_KEY, side);
  } catch {
    /* storage unavailable */
  }
};

function Choice({ href, title, subtitle, circle, side, children }: { href: string; title: string; subtitle: string; circle: string; side: "worker" | "client"; children: React.ReactNode }) {
  return (
    <Link href={href} onClick={() => rememberSide(side)} className="group flex flex-col items-center text-center outline-none">
      <span
        data-ripple
        className={`relative grid size-[min(60vw,31dvh,17rem)] place-items-center rounded-full p-[9%] shadow-[0_18px_40px_-12px_rgba(13,27,56,.45)] ring-8 ring-white transition-transform duration-200 group-active:scale-95 group-focus-visible:ring-brand-300 ${circle}`}
      >
        <span aria-hidden="true" className="blueprint-grid absolute inset-0 rounded-full opacity-30" />
        <span className="relative h-full w-full">{children}</span>
      </span>
      <span className="mt-4 max-w-[17rem] text-lg font-semibold leading-snug text-navy-900">{title}</span>
      <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand-700">
        {subtitle} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

/** Web app start screen: two big choices — find work, or get help at home. */
export function AppLanding() {
  const { profile } = useAuth();
  const workHref = profile?.role === "worker" ? "/dashboard/worker" : "/register/worker";

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f6f8fc] px-6 pb-[calc(1.25rem+var(--safe-bottom,0px))] pt-[calc(1.25rem+var(--safe-top,0px))]">
      <header className="flex items-center justify-center gap-2.5">
        <LogoMark className="h-10 w-10 shadow-sm" />
        <span className="font-display text-lg font-bold text-navy-900">{siteConfig.name}</span>
      </header>

      <h1 className="mt-5 text-center text-2xl font-semibold text-navy-900">How can we help you?</h1>

      <div className="flex flex-1 flex-col items-center justify-evenly gap-6 py-4 sm:flex-row">
        <Choice side="worker" href={workHref} title="Looking for a job / construction work" subtitle={profile?.role === "worker" ? "Open my jobs" : "Join as a worker"} circle="bg-gradient-to-br from-brand-400 to-brand-600">
          <WorkGraphic />
        </Choice>
        <Choice side="client" href="/home" title="Need help with home solutions" subtitle="Construction, repair & interiors" circle="bg-gradient-to-br from-navy-700 to-navy-950">
          <HomeGraphic />
        </Choice>
      </div>

      {!profile && (
        <p className="text-center text-sm text-navy-500">
          Already a member?{" "}
          <Link href="/login" className="font-semibold text-navy-900 underline-offset-2 hover:underline">
            Sign in
          </Link>
        </p>
      )}
      <p className="mt-3 text-center">
        <Link href="/pwa-admin" className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-600">
          <ShieldCheck className="h-3.5 w-3.5" /> Admin login
        </Link>
      </p>
    </div>
  );
}
