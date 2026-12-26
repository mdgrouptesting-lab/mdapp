import type { GeoPoint } from "@/lib/trades";

/** The customer's chosen area in the web app (shared by Home solutions, worker lists and requests). */
const AREA_KEY = "md-home-area";

export function loadHomeArea(): GeoPoint | null {
  try {
    const v = JSON.parse(window.localStorage?.getItem(AREA_KEY) || "null");
    return v && typeof v.lat === "number" && typeof v.lng === "number" ? v : null;
  } catch {
    return null;
  }
}

export function saveHomeArea(p: GeoPoint) {
  try {
    window.localStorage?.setItem(AREA_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}
