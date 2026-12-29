/**
 * Worker availability (shared by the browser and the server).
 *
 * A worker sets:
 *  - which weekdays they work (e.g. Mon–Sat, Sunday off)
 *  - how many hours a normal working day has
 *  - special dates from the calendar: a day off (0) or a short day (e.g. only 2 hours)
 *
 * From that and their open bookings we estimate when they are next free for a new job.
 * All dates are "YYYY-MM-DD" in India time (IST).
 */

export type Availability = {
  /** weekdays worked: 0 = Sunday … 6 = Saturday */
  days: number[];
  /** hours in a normal working day */
  hours: number;
  /** specific dates → hours that day (0 = not available) */
  dates: Record<string, number>;
};

export const defaultAvailability: Availability = { days: [1, 2, 3, 4, 5, 6], hours: 8, dates: {} };

/** choices for a normal working day */
export const hourOptions = [2, 4, 6, 8, 10, 12];
/** choices for a short day picked on the calendar */
export const shortDayOptions = [1, 2, 3, 4, 5, 6];

export const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const weekdayShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** Monday-first order used in the pickers */
export const weekOrder = [1, 2, 3, 4, 5, 6, 0];

/** Rough hours one job takes, per trade (painting / tiles / masonry usually take a full day or more). */
const jobHoursByTrade: Record<string, number> = {
  plumber: 2,
  electrician: 2,
  "ac-appliance": 2,
  carpenter: 3,
  welder: 3,
  painter: 8,
  tiles: 8,
  mason: 8,
  "false-ceiling": 8,
  waterproofing: 6,
  cleaning: 4,
  "pest-control": 3,
  "glass-aluminium": 6,
  borewell: 8,
  "water-tank": 3,
  drainage: 4,
  gardening: 4,
  cctv: 4,
  solar: 6,
  flooring: 8,
  "rod-binder": 8,
  shuttering: 8,
  roofing: 8,
  demolition: 8,
  excavation: 8,
};
export const jobHoursFor = (trade?: string) => (trade && jobHoursByTrade[trade]) || 3;

/** a day counts as "free" when at least this many hours are left */
const MIN_FREE_HOURS = 2;
/** workers stop by 8 PM, so late in the evening "today" is over */
const DAY_END_HOUR = 20;
/** how far ahead we plan */
export const LOOKAHEAD_DAYS = 60;

const IST_MS = 5.5 * 3600 * 1000;
/** a Date whose UTC fields are the current India wall-clock time */
const istNow = () => new Date(Date.now() + IST_MS);
const ymd = (d: Date) => d.toISOString().slice(0, 10);

export const todayYmd = () => ymd(istNow());
export const istHour = () => istNow().getUTCHours();
export function addDays(day: string, n: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return ymd(d);
}
export const weekdayOf = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();
export const isYmd = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

const clampHours = (v: unknown, max = 16) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
};

/** Clean any stored / submitted value into a valid Availability (old workers get the default). */
export function normalizeAvailability(raw: unknown): Availability {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const days = Array.isArray(r.days)
    ? [...new Set(r.days.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6))].sort((a, b) => a - b)
    : [...defaultAvailability.days];
  const h = clampHours(r.hours);
  const hours = h && h >= 1 ? h : defaultAvailability.hours;
  const today = todayYmd();
  const last = addDays(today, 366);
  const entries: [string, number][] = [];
  if (r.dates && typeof r.dates === "object") {
    for (const [k, v] of Object.entries(r.dates as Record<string, unknown>)) {
      const n = clampHours(v);
      if (isYmd(k) && k >= today && k <= last && n !== null) entries.push([k, n]);
    }
  }
  entries.sort((a, b) => a[0].localeCompare(b[0]));
  const dates: Record<string, number> = {};
  for (const [k, n] of entries.slice(0, 150)) {
    // drop entries that just repeat the normal week
    if (n !== (days.includes(weekdayOf(k)) ? hours : 0)) dates[k] = n;
  }
  return { days, hours, dates };
}

/** working hours on one date */
export function hoursOn(av: Availability, day: string) {
  if (day in av.dates) return av.dates[day]!;
  return av.days.includes(weekdayOf(day)) ? av.hours : 0;
}

/** "Mon–Sat · 8 hrs a day" */
export function describeWeek(av: Availability) {
  if (!av.days.length) return "No working days set";
  const order = weekOrder.filter((d) => av.days.includes(d));
  const idx = order.map((d) => weekOrder.indexOf(d));
  const continuous = idx.every((v, i) => i === 0 || v === idx[i - 1]! + 1);
  const days =
    order.length === 7 ? "Every day" : continuous && order.length > 2 ? `${weekdayShort[order[0]!]}–${weekdayShort[order[order.length - 1]!]}` : order.map((d) => weekdayShort[d]).join(", ");
  return `${days} · ${av.hours} hrs a day`;
}

export type OpenJob = { trade?: string; preferredDate?: string; createdAt?: number | null };

/**
 * Free hours per date (today … LOOKAHEAD_DAYS) after the worker's open jobs are placed:
 * a job starts on its preferred date (or the first free day) and spills into the next working days.
 */
export function freeHours(av: Availability, jobs: OpenJob[], today = todayYmd(), nowHour = istHour()) {
  const days: string[] = [];
  const free = new Map<string, number>();
  for (let i = 0; i < LOOKAHEAD_DAYS; i++) {
    const d = addDays(today, i);
    let h = hoursOn(av, d);
    if (i === 0) h = Math.min(h, Math.max(0, DAY_END_HOUR - Math.max(nowHour, 8)));
    days.push(d);
    free.set(d, h);
  }
  const sorted = [...jobs].sort(
    (a, b) => (a.preferredDate || "9999").localeCompare(b.preferredDate || "9999") || (a.createdAt ?? 0) - (b.createdAt ?? 0),
  );
  for (const job of sorted) {
    let left = jobHoursFor(job.trade);
    const start = isYmd(job.preferredDate) && job.preferredDate > today ? job.preferredDate : today;
    for (const d of days) {
      if (left <= 0) break;
      if (d < start) continue;
      const take = Math.min(free.get(d)!, left);
      free.set(d, free.get(d)! - take);
      left -= take;
    }
  }
  return free;
}

/** First date the worker can start a new job, or null if not within the planning window. */
export function nextFreeDay(av: Availability, jobs: OpenJob[], today = todayYmd(), nowHour = istHour()) {
  for (const [d, h] of freeHours(av, jobs, today, nowHour)) if (h >= MIN_FREE_HOURS) return d;
  return null;
}

/** Whole days from `today` to `day` (0 = today). */
export const daysUntil = (day: string, today: string) => Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);

/** "Today", "Tomorrow", "Wed, 30 Dec" */
export function dayLabel(day: string, today = todayYmd()) {
  const n = daysUntil(day, today);
  if (n <= 0) return "Today";
  if (n === 1) return "Tomorrow";
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

/** "about 2 hours", "about 1 day" */
export function jobLengthLabel(trade?: string) {
  const h = jobHoursFor(trade);
  return h >= 8 ? "about 1 day or more" : `about ${h} hours`;
}

/** What the customer sees after sending a request. */
export type AvailabilityEstimate = {
  today: string;
  trade: string;
  /** workers for this trade covering the area */
  total: number;
  /** of those, free today / within the next 2 days */
  freeToday: number;
  freeSoon: number;
  /** earliest date any of them is free */
  next: string | null;
  /** when a single worker was asked for */
  worker?: { name: string; nextFree: string | null } | null;
};
