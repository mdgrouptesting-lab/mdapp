"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { siteConfig } from "@/lib/config";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const DISMISS_KEY = "md-install-dismissed";

/** localStorage is null / throws inside many Android WebView wrappers — never let that crash the page. */
const storage = {
  get(key: string) {
    try { return window.localStorage?.getItem(key) ?? null; } catch { return null; }
  },
  set(key: string, value: string) {
    try { window.localStorage?.setItem(key, value); } catch { /* storage unavailable */ }
  },
};

/** Snackbar offering to install the PWA (Chrome / Android fire `beforeinstallprompt`). Sits above the bottom nav in app mode. */
export function InstallAppPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    // already running as the installed app
    if (window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone) return;
    const dismissedAt = Number(storage.get(DISMISS_KEY) || 0);
    if (Date.now() - dismissedAt < 7 * 24 * 60 * 60 * 1000) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!event) return null;

  const dismiss = () => {
    storage.set(DISMISS_KEY, String(Date.now()));
    setEvent(null);
  };

  return (
    <div className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom,0px))] z-[60] mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-navy-900 p-3 pl-4 text-white shadow-2xl app:bottom-[calc(var(--app-nav-h)+12px+var(--safe-bottom))] app:sm:bottom-[calc(12px+var(--safe-bottom))]">
      <LogoMark className="h-10 w-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">Get the {siteConfig.name} app</p>
        <p className="truncate text-xs text-navy-300">Faster, works offline, opens from your home screen</p>
      </div>
      <button
        type="button"
        onClick={async () => {
          await event.prompt();
          await event.userChoice.catch(() => undefined);
          setEvent(null);
        }}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-brand-500 px-4 text-sm font-semibold"
      >
        <Download className="h-4 w-4" /> Install
      </button>
      <button type="button" onClick={dismiss} aria-label="Dismiss" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-navy-300">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
