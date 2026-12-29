import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { notifyCompany } from "@/lib/mail";
import { postOrigin } from "@/lib/origin";
import { errorResponse, HttpError } from "@/lib/server-auth";
import { findSubsection, subsectionLabel } from "@/lib/content/helpers";
import { getSiteContent } from "@/lib/content/server";
import { COMPANY_SERVICE, isValidPoint, tradeBySlug } from "@/lib/trades";
import { isValidIndianPhone } from "@/lib/utils";

export const runtime = "nodejs";

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
const WHEN = ["As soon as possible", "Today", "Tomorrow", "This week"];
/** only our own Firebase Storage links */
const isStorageUrl = (u: unknown): u is string =>
  typeof u === "string" && /^https:\/\/(firebasestorage\.googleapis\.com|[a-z0-9.-]+\.firebasestorage\.app)\//.test(u) && u.length < 1200;

/** Web app "Home solutions" request — no login needed (linked to the account when signed in). */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    if (body.website) return Response.json({ ok: true }); // honeypot for bots

    // either a home trade (workers see it) or one of MD Group's own services (only the PWA admin sees it)
    const company = body.service ? findSubsection((await getSiteContent()).services, clip(body.service, 120)) : undefined;
    const trade = company ? { slug: COMPANY_SERVICE, title: subsectionLabel(company.category, company.subsection) } : tradeBySlug(clip(body.trade, 40));
    if (!trade) throw new HttpError(400, "Please choose a service");
    const data: Record<string, unknown> = {
      trade: trade.slug,
      tradeTitle: trade.title,
      service: company?.subsection.slug ?? null,
      name: clip(body.name, 80),
      phone: clip(body.phone, 20),
      address: clip(body.address, 300),
      problem: clip(body.problem, 2000),
      when: WHEN.includes(body.when) ? body.when : WHEN[0],
      photos: (Array.isArray(body.photos) ? body.photos : []).filter(isStorageUrl).slice(0, 4),
      location: null,
      uid: null,
      status: "new",
    };
    if (!data.name) throw new HttpError(400, "Please enter your name");
    if (!isValidIndianPhone(data.phone as string)) throw new HttpError(400, "Please enter a valid 10-digit mobile number");
    if (!data.address) throw new HttpError(400, "Please enter your address");
    if (!data.problem) throw new HttpError(400, "Please describe the problem");

    const loc = body.location || {};
    if (isValidPoint(loc.lat, loc.lng)) data.location = { lat: loc.lat, lng: loc.lng, label: clip(loc.label, 80) };

    const token = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
    if (token) data.uid = await adminAuth().verifyIdToken(token).then((d) => d.uid).catch(() => null);

    const ref = await adminDb().collection("homeRequests").add({ ...data, ...postOrigin(req, "pwa"), createdAt: FieldValue.serverTimestamp() });

    const where = data.location as { lat: number; lng: number } | null;
    await notifyCompany(`New home request: ${trade.title} — ${data.name}`, {
      Service: trade.title,
      Name: data.name as string,
      Phone: data.phone as string,
      Address: data.address as string,
      Problem: data.problem as string,
      When: data.when as string,
      Map: where ? `https://maps.google.com/?q=${where.lat},${where.lng}` : "—",
      Photos: String((data.photos as string[]).length || "—"),
    }, data.photos as string[], "/pwa-admin");

    return Response.json({ ok: true, id: ref.id });
  } catch (e) {
    return errorResponse(e);
  }
}
