"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, CalendarCheck, CalendarDays, Home, Inbox, LayoutDashboard, LayoutGrid, Newspaper, Phone, UserRound, type LucideIcon } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { useAuth } from "@/components/auth/AuthProvider";
import { siteConfig } from "@/lib/config";
import { useSiteContent, useSiteInfo } from "@/components/content/SiteContentProvider";
import { findService } from "@/lib/content/helpers";
import { tradeBySlug } from "@/lib/trades";
import type { ServicesContent } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { isAppMode } from "@/lib/appMode";

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

type Destination = { href: string; label: string; Icon: LucideIcon; match: (p: string) => boolean };

/** Workers get their own app: only their dashboard, requests, calendar and profile. */
const workerDestinations: Destination[] = [
  { href: "/dashboard/worker", label: "Dashboard", Icon: LayoutDashboard, match: (p) => p === "/dashboard/worker" || p === "/dashboard" },
  { href: "/dashboard/worker/requests", label: "Requests", Icon: Inbox, match: (p) => p.startsWith("/dashboard/worker/requests") },
  { href: "/dashboard/worker/calendar", label: "Calendar", Icon: CalendarDays, match: (p) => p.startsWith("/dashboard/worker/calendar") },
  { href: "/dashboard/profile", label: "Profile", Icon: UserRound, match: (p) => p.startsWith("/dashboard/profile") },
];

const under = (p: string, roots: string[]) => roots.some((r) => p === r || p.startsWith(`${r}/`));
/** customer screens a worker must not see, and worker screens a customer must not see */
const customerOnly = ["/home", "/booking", "/services", "/membership", "/register", "/dashboard/client"];
const workerOnly = ["/dashboard/worker", "/register"];

/** In the web app a worker and a customer are two separate sides — never mixed. */
function useRoleGuard(pathname: string) {
  const { profile } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!profile || !isAppMode()) return;
    if (profile.role === "worker" && (pathname === "/" || under(pathname, customerOnly))) router.replace("/dashboard/worker");
    else if (profile.role === "client" && (pathname === "/" || under(pathname, workerOnly))) router.replace("/home");
  }, [profile, pathname, router]);
}

function useDestinations(): Destination[] {
  const { profile } = useAuth();
  if (profile?.role === "worker") return workerDestinations;
  const accountHref = profile ? (profile.role === "admin" ? "/pwa-admin" : "/dashboard") : "/login";
  return [
    { href: "/home", label: "Home", Icon: Home, match: (p) => p.startsWith("/home") },
    { href: "/services", label: "Services", Icon: LayoutGrid, match: (p) => p.startsWith("/services") },
    { href: "/booking", label: "Book", Icon: CalendarCheck, match: (p) => p.startsWith("/booking") },
    { href: "/blog", label: "Updates", Icon: Newspaper, match: (p) => p.startsWith("/blog") },
    {
      href: accountHref,
      label: "Account",
      Icon: UserRound,
      match: (p) => ["/dashboard", "/login", "/register", "/membership"].some((r) => p.startsWith(r)),
    },
  ];
}

const exactTitles: Record<string, string> = {
  "/": siteConfig.name,
  "/home": "Home solutions",
  "/home/request": "Service request",
  "/home/book": "Book a worker",
  "/services": "Services",
  "/booking": "Book a site visit",
  "/blog": "Updates",
  "/about": "About us",
  "/contact": "Contact us",
  "/membership": "Membership",
  "/photo-credits": "Photo credits",
  "/login": "Sign in",
  "/register/client": "Create account",
  "/register/worker": "Join as worker",
  "/dashboard": "My account",
  "/dashboard/client": "My requests",
  "/dashboard/client/new-request": "Report a problem",
  "/dashboard/worker": "Dashboard",
  "/dashboard/worker/requests": "Job requests",
  "/dashboard/worker/calendar": "My calendar",
  "/dashboard/profile": "Profile",
};

/** Screens that are a top-level destination show the app logo instead of a back arrow. */
const rootScreens = new Set([
  "/",
  "/home",
  "/services",
  "/booking",
  "/blog",
  "/login",
  "/dashboard",
  "/dashboard/client",
  "/dashboard/worker",
  "/dashboard/worker/requests",
  "/dashboard/worker/calendar",
  "/dashboard/profile",
]);

function titleFor(pathname: string, services: ServicesContent) {
  if (exactTitles[pathname]) return exactTitles[pathname];
  const service = pathname.match(/^\/services\/([^/]+)/);
  if (service) return findService(services, service[1])?.title ?? "Service";
  const trade = pathname.match(/^\/home\/([^/]+)$/);
  if (trade && tradeBySlug(trade[1])) return `Find a ${tradeBySlug(trade[1])!.title}`;
  if (pathname.startsWith("/blog/")) return "Article";
  return siteConfig.name;
}

/* ------------------------------------------------------------------ */
/* Material ripple — any element with data-ripple                      */
/* ------------------------------------------------------------------ */

function useRipple() {
  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      if (!document.documentElement.classList.contains("app-mode")) return;
      const host = (event.target as Element | null)?.closest<HTMLElement>("[data-ripple]");
      if (!host) return;
      host.classList.add("ripple-host");
      const rect = host.getBoundingClientRect();
      const size = Math.hypot(rect.width, rect.height) * 2;
      const ripple = document.createElement("span");
      ripple.className = "md-ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      host.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
}

/* ------------------------------------------------------------------ */
/* Chrome                                                              */
/* ------------------------------------------------------------------ */

export function AppChrome({ bottomNav = true }: { bottomNav?: boolean }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const destinations = useDestinations();
  const { profile } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useRipple();
  useRoleGuard(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const isRoot = rootScreens.has(pathname);
  const content = useSiteContent();
  const info = useSiteInfo();
  const title = titleFor(pathname, content.services);
  // the start screen ("/") is full-screen: no app bars
  if (pathname === "/") return null;

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push(pathname.split("/").slice(0, -1).join("/") || "/");
  };

  return (
    <>
      {/* ---------- top app bar (M3 small) ---------- */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 hidden select-none items-end bg-navy-900 pt-[var(--safe-top)] text-white transition-shadow duration-200 app:flex",
          scrolled && "shadow-[0_2px_6px_rgba(0,0,0,.28)]",
        )}
      >
        <div className="flex h-[var(--app-bar-h)] w-full min-w-0 items-center gap-1 pl-[max(4px,var(--safe-left))] pr-[max(4px,var(--safe-right))]">
          {isRoot ? (
            <Link
              href={profile?.role === "worker" ? "/dashboard/worker" : profile?.role === "client" ? "/home" : "/"}
              aria-label={`${siteConfig.name} home`}
              className="grid h-12 w-12 shrink-0 place-items-center"
            >
              <LogoMark className="h-8 w-8" />
            </Link>
          ) : (
            <button type="button" data-ripple onClick={goBack} aria-label="Back" className="grid h-12 w-12 shrink-0 place-items-center rounded-full">
              <ArrowLeft className="relative h-6 w-6" />
            </button>
          )}
          <h1 className="min-w-0 flex-1 truncate pl-1 text-[22px] font-normal leading-7 tracking-normal">{title}</h1>
          <a href={info.phoneHref} data-ripple aria-label="Call us" className="grid h-12 w-12 shrink-0 place-items-center rounded-full">
            <Phone className="relative h-[22px] w-[22px]" />
          </a>
          <Link
            href={profile ? (profile.role === "admin" ? "/pwa-admin" : profile.role === "worker" ? "/dashboard/profile" : "/dashboard") : "/login"}
            data-ripple
            aria-label="Account"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full"
          >
            <span className="relative grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-sm font-medium text-white">
              {profile?.name ? profile.name.trim().charAt(0).toUpperCase() : <UserRound className="h-[18px] w-[18px]" />}
            </span>
          </Link>
        </div>
      </header>

      {bottomNav && (
        <>
          {/* ---------- bottom navigation bar (phones) ---------- */}
          <nav
            aria-label="Main"
            style={{ gridTemplateColumns: `repeat(${destinations.length}, minmax(0, 1fr))` }}
            className="fixed inset-x-0 bottom-0 z-50 hidden select-none border-t border-navy-100/70 bg-[#eef2fa] pb-[var(--safe-bottom)] pl-[var(--safe-left)] pr-[var(--safe-right)] app:grid app:sm:hidden"
          >
            {destinations.map(({ href, label, Icon, match }) => {
              const active = match(pathname);
              return (
                <Link
                  key={label}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="group flex h-[var(--app-nav-h)] min-w-0 flex-col items-center justify-center gap-1"
                >
                  <span
                    data-ripple
                    className={cn(
                      "grid h-8 w-16 place-items-center rounded-full transition-colors duration-200",
                      active ? "bg-brand-200 text-brand-900" : "text-navy-600",
                    )}
                  >
                    <Icon className="relative h-6 w-6" strokeWidth={active ? 2.4 : 1.9} />
                  </span>
                  <span className={cn("max-w-full truncate px-1 text-xs leading-4", active ? "font-bold text-navy-900" : "font-medium text-navy-600")}>
                    {label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* ---------- navigation rail (tablets / landscape) ---------- */}
          <nav
            aria-label="Main"
            className="fixed bottom-0 left-0 top-[calc(var(--app-bar-h)+var(--safe-top))] z-40 hidden w-[calc(var(--app-rail-w)+var(--safe-left))] select-none flex-col items-center gap-3 border-r border-navy-100/70 bg-[#eef2fa] pb-[var(--safe-bottom)] pl-[var(--safe-left)] pt-4 app:sm:flex"
          >
            {destinations.map(({ href, label, Icon, match }) => {
              const active = match(pathname);
              return (
                <Link key={label} href={href} aria-current={active ? "page" : undefined} className="flex w-full flex-col items-center gap-1">
                  <span
                    data-ripple
                    className={cn("grid h-8 w-14 place-items-center rounded-full transition-colors", active ? "bg-brand-200 text-brand-900" : "text-navy-600")}
                  >
                    <Icon className="relative h-6 w-6" strokeWidth={active ? 2.4 : 1.9} />
                  </span>
                  <span className={cn("text-xs", active ? "font-bold text-navy-900" : "font-medium text-navy-600")}>{label}</span>
                </Link>
              );
            })}
          </nav>
        </>
      )}
    </>
  );
}

/** Pads screen content clear of the app bars and plays the screen transition. No effect on the normal website. */
export function AppFrame({ children, bottomNav = true }: { children: React.ReactNode; bottomNav?: boolean }) {
  const pathname = usePathname();
  if (pathname === "/") {
    // full-screen start screen: no bar padding
    return (
      <div key={pathname} className="app-screen">
        {children}
      </div>
    );
  }
  return (
    <div
      className={cn(
        "app:min-h-[100dvh] app:pt-[calc(var(--app-bar-h)+var(--safe-top))]",
        bottomNav
          ? "app:pb-[calc(var(--app-nav-h)+var(--safe-bottom))] app:sm:pb-[var(--safe-bottom)] app:sm:pl-[calc(var(--app-rail-w)+var(--safe-left))]"
          : "app:pb-[var(--safe-bottom)]",
      )}
    >
      <div key={pathname} className="app-screen">
        {children}
      </div>
    </div>
  );
}
