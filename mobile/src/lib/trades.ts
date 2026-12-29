import { servicePhoto } from "./servicePhotos";

/**
 * The 25 home-service trades. Workers pick these as skills when they register,
 * customers pick one on the Home Solutions screen — same slugs, so requests can be matched to workers.
 */
export type Trade = {
  slug: string;
  title: string;
  /** what a customer gets help with */
  short: string;
  /** tile colours (full class names so Tailwind keeps them) */
  tile: string;
  glow: string;
  /** photo to use when it is not the slug's own, see lib/servicePhotos */
  photo?: string;
};

export const trades: Trade[] = [
  { slug: "plumber", title: "Plumber", short: "Taps, pipes, leaks & bathroom fittings", tile: "from-sky-400 via-sky-500 to-blue-700", glow: "bg-sky-300" },
  { slug: "electrician", title: "Electrician", short: "Wiring, switches, fans & lights", tile: "from-amber-300 via-amber-500 to-orange-600", glow: "bg-yellow-200" },
  { slug: "mason", title: "Mason / Construction", short: "Brickwork, plaster, cracks & new work", tile: "from-orange-400 via-brand-500 to-brand-700", glow: "bg-orange-200" },
  { slug: "painter", title: "Painter", short: "Interior, exterior & texture painting", tile: "from-fuchsia-400 via-pink-500 to-rose-600", glow: "bg-pink-200" },
  { slug: "carpenter", title: "Carpenter", short: "Doors, windows & furniture work", tile: "from-amber-600 via-orange-700 to-amber-900", glow: "bg-amber-200" },
  { slug: "tiles", title: "Tile Fitter", short: "Floor & wall tiles, marble, granite", tile: "from-teal-300 via-teal-500 to-emerald-700", glow: "bg-teal-200" },
  { slug: "welder", title: "Welder / Fabricator", short: "Gates, grills, sheds & steel work", tile: "from-slate-500 via-slate-700 to-navy-900", glow: "bg-orange-300" },
  { slug: "ac-appliance", title: "AC & Appliance Repair", short: "AC, fridge, washing machine & more", tile: "from-cyan-300 via-cyan-500 to-sky-700", glow: "bg-cyan-100" },
  { slug: "false-ceiling", title: "POP / False Ceiling", short: "POP, gypsum & PVC ceilings", tile: "from-violet-400 via-violet-500 to-purple-700", glow: "bg-violet-200" },
  { slug: "waterproofing", title: "Waterproofing", short: "Roof & wall seepage, damp walls", tile: "from-indigo-400 via-blue-600 to-navy-800", glow: "bg-blue-200" },
  { slug: "cleaning", title: "Home Cleaning", short: "Deep cleaning of kitchen, bathroom & full house", tile: "from-lime-400 via-green-500 to-emerald-700", glow: "bg-lime-200" },
  { slug: "pest-control", title: "Pest Control", short: "Termites, cockroaches, mosquitoes & rats", tile: "from-red-400 via-red-600 to-rose-800", glow: "bg-red-200" },
  { slug: "glass-aluminium", title: "Glass & Aluminium Work", short: "Sliding windows, partitions & glass doors", tile: "from-sky-300 via-indigo-400 to-indigo-700", glow: "bg-sky-200" },
  { slug: "borewell", title: "Borewell & Water Pump", short: "Boring, motor fitting & pump repair", tile: "from-blue-400 via-blue-600 to-indigo-800", glow: "bg-blue-200" },
  { slug: "water-tank", title: "Water Tank Service", short: "Tank cleaning, fitting & leak repair", tile: "from-cyan-400 via-teal-500 to-teal-800", glow: "bg-cyan-200" },
  { slug: "drainage", title: "Drainage & Septic Tank", short: "Blocked drains, septic tank & sewer lines", tile: "from-stone-400 via-stone-600 to-stone-800", glow: "bg-stone-200" },
  { slug: "gardening", title: "Gardening & Landscaping", short: "Lawn, plants, trimming & garden design", tile: "from-green-400 via-emerald-600 to-green-800", glow: "bg-green-200" },
  { slug: "cctv", title: "CCTV & Security", short: "Cameras, video doorbells & smart locks", tile: "from-zinc-500 via-zinc-700 to-zinc-900", glow: "bg-sky-300" },
  { slug: "solar", title: "Solar & Inverter", short: "Solar panels, inverters & batteries", tile: "from-yellow-400 via-amber-500 to-orange-700", glow: "bg-yellow-200" },
  { slug: "flooring", title: "Wooden & Vinyl Flooring", short: "Laminate, wood, vinyl & carpet floors", tile: "from-orange-300 via-amber-600 to-yellow-900", glow: "bg-orange-200" },
  { slug: "rod-binder", title: "Rod Binder / Steel Fixer", short: "Rod cutting, bending & binding for RCC", tile: "from-slate-400 via-slate-600 to-slate-800", glow: "bg-slate-200" },
  { slug: "shuttering", title: "Shuttering / Centering", short: "Formwork for slabs, beams & columns", tile: "from-yellow-500 via-orange-600 to-red-700", glow: "bg-yellow-200" },
  { slug: "roofing", title: "Roofing & Sheds", short: "Tin, tile & polycarbonate roofs and sheds", tile: "from-rose-400 via-rose-600 to-red-800", glow: "bg-rose-200" },
  { slug: "demolition", title: "Demolition & Debris", short: "Breaking walls, removal & site clearing", tile: "from-neutral-500 via-neutral-700 to-neutral-900", glow: "bg-orange-300" },
  { slug: "excavation", title: "Excavation / Earthwork", short: "Digging, land filling & levelling", tile: "from-amber-500 via-yellow-700 to-stone-800", glow: "bg-amber-200" },
];

export const tradeBySlug = (slug: string) => trades.find((t) => t.slug === slug);

/** `trade` value of requests for MD Group's own services. It is not a worker skill, so workers never see them. */
export const COMPANY_SERVICE = "company";

/** Shows one of MD Group's own sub-services with the same artwork as a trade. */
export const companyTrade = (category: { slug: string; title: string; icon: string }, sub: { slug: string; title: string; short: string }): Trade => ({
  slug: `svc-${category.icon}`,
  title: sub.title,
  short: sub.short,
  tile: "from-navy-600 via-navy-800 to-navy-950",
  glow: "bg-orange-300",
  photo: servicePhoto(sub.slug, category.slug),
});

export const experienceOptions = ["Less than 1 year", "1-3 years", "3-5 years", "5-10 years", "10+ years"];

/** Work-area radius choices in km. */
export const radiusOptions = [5, 10, 20, 30, 50];

export type GeoPoint = { lat: number; lng: number; label: string };
export type WorkArea = GeoPoint & { radiusKm: number };

/** Towns in Tripura for quick picking on the map. */
export const tripuraPlaces: GeoPoint[] = [
  { label: "Agartala", lat: 23.8315, lng: 91.2868 },
  { label: "Udaipur", lat: 23.5333, lng: 91.4833 },
  { label: "Dharmanagar", lat: 24.3667, lng: 92.1667 },
  { label: "Kailashahar", lat: 24.3333, lng: 92.0167 },
  { label: "Ambassa", lat: 23.936, lng: 91.854 },
  { label: "Belonia", lat: 23.25, lng: 91.4547 },
  { label: "Khowai", lat: 24.0667, lng: 91.6 },
  { label: "Teliamura", lat: 23.85, lng: 91.65 },
  { label: "Sonamura", lat: 23.4667, lng: 91.2667 },
  { label: "Bishalgarh", lat: 23.6667, lng: 91.2833 },
  { label: "Melaghar", lat: 23.495, lng: 91.32 },
  { label: "Kamalpur", lat: 24.2, lng: 91.83 },
  { label: "Sabroom", lat: 23.0, lng: 91.72 },
];

/** Rough bounds check so saved points stay around North-East India. */
export const isValidPoint = (lat: unknown, lng: unknown) =>
  typeof lat === "number" && typeof lng === "number" && Number.isFinite(lat) && Number.isFinite(lng) && lat > 6 && lat < 38 && lng > 68 && lng < 98;

/** Straight-line distance in km between two points (haversine). */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Preferred working-time choices on a booking request. */
export const timeSlots = ["Morning (8 AM – 12 PM)", "Afternoon (12 – 4 PM)", "Evening (4 – 8 PM)", "Any time"];

export type BookingStatus = "pending" | "accepted" | "declined" | "completed" | "cancelled";

/** Public worker card shown to customers (no phone, email or exact location). */
export type PublicWorker = {
  uid: string;
  name: string;
  skills: string[];
  experience: string;
  about: string;
  visitCharge: number | null;
  areaLabel: string;
  radiusKm: number;
  distanceKm: number | null;
  verified: boolean;
  /** e.g. "Mon–Sat · 8 hrs a day" */
  week?: string;
  /** first date (YYYY-MM-DD) the worker can take a new job — null when fully booked */
  nextFree?: string | null;
};

/** A customer → worker booking request, as the API returns it. */
export type Booking = {
  id: string;
  trade: string;
  tradeTitle: string;
  workerId: string;
  workerName: string;
  /** only after the worker accepts */
  workerPhone?: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  area: GeoPoint | null;
  address?: string;
  problem?: string;
  suggestions?: string;
  preferredDate?: string;
  timeSlot?: string;
  photos?: string[];
  status: BookingStatus;
  workerNote?: string;
  /** the worker moved the visit to a new date */
  postponed?: boolean;
  /** "home-request" when a worker took an open request from the area */
  source?: string;
  /** ₹ the customer pays in the app once the work is done; null until the worker enters it */
  amount?: number | null;
  /** the amount is the worker's own charge from when they were booked, so nobody can change it */
  amountFixed?: boolean;
  paid?: boolean;
  paidAt?: number | null;
  /** paid with the test buttons under the QR code: no real money */
  paymentTest?: boolean;
  createdAt: number | null;
  updatedAt: number | null;
};

/** The worker's payment line on a booking. */
export function workerPayText(b: Booking) {
  const customer = b.customerName.split(/\s+/)[0];
  if (b.paid) return `${customer} paid ₹${b.amount} in the app${b.paymentTest ? " (test payment)" : ""}`;
  if (b.status === "declined" || b.status === "cancelled") return "";
  if (!b.customerId) return b.status === "pending" ? "" : "This customer booked without an account, so they can't pay in the app";
  if (b.status === "completed") return b.amount ? `Waiting for ${customer} to pay ₹${b.amount} in the app` : `Enter the amount so ${customer} can pay in the app`;
  return b.amount ? `₹${b.amount}, paid in the app after you tap Work done` : "You enter the amount when the work is done. The customer pays in the app";
}

/** An open "find me a worker" request in a worker's area and trade (details only after the ₹50 is paid). */
export type OpenRequest = {
  id: string;
  trade: string;
  tradeTitle: string;
  areaLabel: string;
  distanceKm: number | null;
  createdAt: number | null;
  customerName?: string;
  problem?: string;
  photos?: string[];
  when?: string;
};

/** Workers per trade around one point (Home solutions). */
export type TradeCounts = {
  today: string;
  total: number;
  free: number;
  counts: Record<string, { total: number; free: number }>;
  /** anonymous skill combinations (n workers with exactly these skills) — lets the app count each worker once */
  combos?: { skills: string[]; free: boolean; n: number }[];
};

/** Best guess of a known town named in a free-text address (for older requests saved without a map point). */
export function placeFromAddress(address: unknown): GeoPoint | null {
  const text = ` ${String(address ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
  let best: GeoPoint | null = null;
  for (const p of tripuraPlaces) {
    const name = p.label.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (name && text.includes(` ${name} `) && (!best || name.length > best.label.length)) best = p;
  }
  return best;
}
