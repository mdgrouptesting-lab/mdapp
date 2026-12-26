import { normalizeAvailability } from "./availability";
import { experienceOptions, isValidPoint, radiusOptions, tradeBySlug } from "./trades";

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

/**
 * Cleans the worker fields sent by the registration and "edit work profile" forms.
 * Only fields that were sent (and valid) are returned, ready to save on the user profile.
 */
export function parseWorkerFields(body: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  if (Array.isArray(body.skills)) {
    const skills = [...new Set(body.skills.filter((s): s is string => typeof s === "string" && Boolean(tradeBySlug(s))))];
    if (skills.length) {
      out.skills = skills;
      out.workType = skills.map((s) => tradeBySlug(s)!.title).join(", ").slice(0, 200);
    }
  }
  if (typeof body.experience === "string" && experienceOptions.includes(body.experience)) out.experience = body.experience;
  if (body.about !== undefined) out.about = clip(body.about, 600);
  if (body.visitCharge !== undefined) {
    const n = Math.round(Number(body.visitCharge));
    out.visitCharge = body.visitCharge === "" || body.visitCharge === null || !Number.isFinite(n) || n <= 0 ? null : Math.min(n, 100000);
  }
  const area = (body.workArea || {}) as Record<string, unknown>;
  if (isValidPoint(area.lat, area.lng)) {
    out.workArea = {
      lat: area.lat,
      lng: area.lng,
      label: clip(area.label, 80) || "Work area",
      radiusKm: radiusOptions.includes(Number(area.radiusKm)) ? Number(area.radiusKm) : 10,
    };
    out.city = clip(area.label, 80);
  }
  // working days, hours per day and calendar days off / short days
  if (body.availability && typeof body.availability === "object") out.availability = normalizeAvailability(body.availability);
  return out;
}
