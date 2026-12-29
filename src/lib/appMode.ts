"use client";

import { useEffect, useState } from "react";
import { CLIENT_HEADER } from "./origin";

/**
 * Is the site running as the web app (installed PWA, APK wrapper, or ?app=1)?
 * Uses the same rules as the boot script in app/layout.tsx, so it stays right even if
 * the `app-mode` class on <html> was briefly removed by a React re-render.
 */
export function isAppMode(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as Window & { __mdAppMode?: () => boolean };
  try {
    if (typeof w.__mdAppMode === "function") return w.__mdAppMode();
  } catch {
    /* fall through */
  }
  return (
    document.documentElement.classList.contains("app-mode") ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches
  );
}

/** Sent with every post, see lib/origin. */
export const clientHeader = () => ({ [CLIENT_HEADER]: isAppMode() ? "pwa" : "website" });

/** React hook: true in the web app (decided after mount, so server and first render match). */
export function useIsAppMode() {
  const [app, setApp] = useState(false);
  useEffect(() => setApp(isAppMode()), []);
  return app;
}
