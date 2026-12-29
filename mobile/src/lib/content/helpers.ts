import type { Service, ServiceCategory, ServiceSubsection } from "@/lib/services";
import type { TeamMember } from "@/lib/team";
import { slugify } from "@/lib/utils";
import { siteConfig as brand } from "@/lib/config";
import { defaultContent } from "./defaults";
import type { AboutContent, ContentSection, HomeContent, SiteContent, SiteSettings } from "./types";

/* ------------------------------------------------------------------ choices */

export const serviceIcons: { value: Service["icon"]; label: string }[] = [
  { value: "building", label: "Building" },
  { value: "ruler", label: "Ruler (planning)" },
  { value: "layers", label: "Layers (soil)" },
  { value: "map", label: "Map (survey)" },
  { value: "flask", label: "Flask (testing)" },
  { value: "home", label: "House" },
  { value: "sofa", label: "Sofa (interior)" },
];

/** Colour gradients the admin can pick. Written out in full so Tailwind keeps the classes. */
export const serviceAccents: { value: string; label: string }[] = [
  { value: "from-brand-400 to-brand-600", label: "Orange (brand)" },
  { value: "from-sky-400 to-blue-600", label: "Blue" },
  { value: "from-amber-500 to-orange-700", label: "Amber" },
  { value: "from-emerald-400 to-teal-600", label: "Green" },
  { value: "from-violet-400 to-purple-600", label: "Purple" },
  { value: "from-rose-400 to-red-600", label: "Red" },
  { value: "from-fuchsia-400 to-pink-600", label: "Pink" },
];

/* --------------------------------------------------------------- links etc */

const digits = (v: string) => v.replace(/[^\d+]/g, "");

export const telHref = (phone: string) => (phone.trim() ? `tel:${digits(phone)}` : "");

export function whatsappHref(v: string) {
  const t = v.trim();
  if (!t) return "";
  if (/^https?:\/\//i.test(t)) return t;
  let n = t.replace(/\D/g, "");
  if (n.length === 10) n = `91${n}`;
  return `https://wa.me/${n}`;
}

/** Contact links ready for <a href>. */
export function contactLinks(s: SiteSettings) {
  return { phoneHref: telHref(s.phone), phone2Href: telHref(s.phone2), whatsappHref: whatsappHref(s.whatsapp) };
}

/* ----------------------------------------------------------------- services */

/** Main services plus every sub-service as its own page. */
export function allServicesOf(c: SiteContent["services"]): Service[] {
  const subs = c.categories.flatMap((cat) => cat.subsections.map((s) => ({ ...s, icon: cat.icon, accent: cat.accent })));
  const seen = new Set<string>();
  return [...c.services, ...subs].filter((s) => (seen.has(s.slug) ? false : (seen.add(s.slug), true)));
}

export const findService = (c: SiteContent["services"], slug: string) => allServicesOf(c).find((s) => s.slug === slug);

export function findSubsection(c: SiteContent["services"], slug: string) {
  for (const category of c.categories) {
    const subsection = category.subsections.find((s) => s.slug === slug);
    if (subsection) return { category, subsection };
  }
  return undefined;
}

export function relatedServices(c: SiteContent["services"], slug: string): Service[] {
  const found = findSubsection(c, slug);
  if (found) {
    return found.category.subsections
      .filter((s) => s.slug !== slug)
      .slice(0, 4)
      .map((s) => ({ ...s, icon: found.category.icon, accent: found.category.accent }));
  }
  return c.services.filter((s) => s.slug !== slug).slice(0, 4);
}

/** Label used in the enquiry form's "Service required" list for a sub-service. */
export const subsectionLabel = (category: ServiceCategory, sub: ServiceSubsection) => `${category.title} — ${sub.title}`;

/* ------------------------------------------------------------ normalisation */
/* Saved content is cleaned before use, so a bad save can never break a page. */

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : {});
const str = (v: unknown, d = "") => (typeof v === "string" ? v.slice(0, 5000) : d);
const num = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() && Number.isFinite(Number(v)) ? Number(v) : d);
const list = (v: unknown, d: string[] = []) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean) : d);
const arr = (v: unknown): Raw[] | null => (Array.isArray(v) ? v.map(obj) : null);

/** Unique, URL-safe slugs: fills blanks from the title and de-duplicates. */
function uniqueSlug(raw: unknown, title: string, used: Set<string>) {
  const base = slugify(str(raw) || title).replace(/^-+|-+$/g, "") || "item";
  let slug = base;
  for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;
  used.add(slug);
  return slug;
}

const icons = new Set(serviceIcons.map((i) => i.value));
const accents = new Set(serviceAccents.map((a) => a.value));
const icon = (v: unknown, d: Service["icon"] = "building") => (icons.has(v as Service["icon"]) ? (v as Service["icon"]) : d);
const accent = (v: unknown, d = serviceAccents[0].value) => (accents.has(v as string) ? (v as string) : d);

function normalizeSettings(v: unknown): SiteSettings {
  const r = obj(v);
  const d = defaultContent.settings;
  const social = obj(r.social);
  const stats = arr(r.stats);
  return {
    description: str(r.description, d.description),
    website: str(r.website, d.website),
    phone: str(r.phone, d.phone),
    phone2: str(r.phone2, d.phone2),
    whatsapp: str(r.whatsapp, d.whatsapp),
    email: str(r.email, d.email),
    address: str(r.address, d.address),
    branchAddress: str(r.branchAddress, d.branchAddress),
    licence: str(r.licence, d.licence),
    approval: str(r.approval, d.approval),
    hours: str(r.hours, d.hours),
    mapEmbedUrl: str(r.mapEmbedUrl, d.mapEmbedUrl),
    social: {
      facebook: str(social.facebook, d.social.facebook),
      instagram: str(social.instagram, d.social.instagram),
      youtube: str(social.youtube, d.social.youtube),
      linkedin: str(social.linkedin, d.social.linkedin),
    },
    stats: stats ? stats.map((s) => ({ prefix: str(s.prefix), value: num(s.value), suffix: str(s.suffix), label: str(s.label) })).filter((s) => s.label) : d.stats,
  };
}

function normalizeHome(v: unknown): HomeContent {
  const r = obj(v);
  const d = defaultContent.home;
  const words = list(r.rotatingWords, d.rotatingWords);
  return {
    badge: str(r.badge, d.badge),
    headline: str(r.headline, d.headline),
    rotatingWords: words.length ? words : d.rotatingWords,
    intro: str(r.intro, d.intro),
    highlights: list(r.highlights, d.highlights),
    aboutTitle: str(r.aboutTitle, d.aboutTitle),
    aboutText: str(r.aboutText, d.aboutText),
  };
}

function normalizeProjects(v: unknown, d: AboutContent["completed"]) {
  const r = obj(v);
  const items = arr(r.items);
  return {
    period: str(r.period, d.period),
    items: items ? items.map((p) => ({ client: str(p.client).trim(), floors: str(p.floors).trim(), place: str(p.place).trim() })).filter((p) => p.client) : d.items,
  };
}

function normalizeAbout(v: unknown): AboutContent {
  const r = obj(v);
  const d = defaultContent.about;
  const materials = arr(r.materials);
  return {
    headerTitle: str(r.headerTitle, d.headerTitle),
    headerSubtitle: str(r.headerSubtitle, d.headerSubtitle),
    paragraphs: list(r.paragraphs, d.paragraphs),
    profileImage: str(r.profileImage, d.profileImage),
    vision: str(r.vision, d.vision),
    mission: list(r.mission, d.mission),
    completed: normalizeProjects(r.completed, d.completed),
    ongoing: normalizeProjects(r.ongoing, d.ongoing),
    materials: materials ? materials.map((m) => ({ item: str(m.item).trim(), spec: str(m.spec).trim() })).filter((m) => m.item) : d.materials,
  };
}

function normalizeTeam(v: unknown): TeamMember[] {
  const items = arr(v);
  if (!items) return defaultContent.team;
  const used = new Set<string>();
  return items
    .map((m) => ({ name: str(m.name).trim(), role: str(m.role).trim(), photo: str(m.photo).trim() || "/brand/md-mark.png", bio: str(m.bio).trim(), slug: m.slug }))
    .filter((m) => m.name)
    .map(({ slug, ...m }) => ({ slug: uniqueSlug(slug, m.name, used), ...m }));
}

function normalizeServices(v: unknown): SiteContent["services"] {
  const r = obj(v);
  const d = defaultContent.services;
  const used = new Set<string>();

  const svc = arr(r.services);
  const services: Service[] = svc
    ? svc
        .filter((s) => str(s.title).trim())
        .map((s) => {
          const title = str(s.title).trim();
          return {
            slug: uniqueSlug(s.slug, title, used),
            title,
            short: str(s.short),
            description: str(s.description),
            icon: icon(s.icon),
            features: list(s.features),
            accent: accent(s.accent),
          };
        })
    : d.services.map((s) => (used.add(s.slug), s));

  const cats = arr(r.categories);
  const categorySlugs = new Set<string>();
  const categories: ServiceCategory[] = cats
    ? cats
        .filter((c) => str(c.title).trim())
        .map((c) => {
          const title = str(c.title).trim();
          return {
            slug: uniqueSlug(c.slug, title, categorySlugs),
            title,
            short: str(c.short),
            icon: icon(c.icon),
            accent: accent(c.accent),
            subsections: (arr(c.subsections) ?? [])
              .filter((s) => str(s.title).trim())
              .map((s) => {
                const subTitle = str(s.title).trim();
                return { slug: uniqueSlug(s.slug, subTitle, used), title: subTitle, short: str(s.short), description: str(s.description), features: list(s.features) };
              }),
          };
        })
    : d.categories.map((c) => (c.subsections.forEach((s) => used.add(s.slug)), c));

  const featured = arr(r.featured);
  return {
    services,
    categories,
    featured: featured
      ? featured.map((f) => ({ title: str(f.title).trim(), slug: str(f.slug).trim() })).filter((f) => f.title && used.has(f.slug))
      : d.featured.filter((f) => used.has(f.slug)),
  };
}

const normalizers: { [K in ContentSection]: (v: unknown) => SiteContent[K] } = {
  settings: normalizeSettings,
  home: normalizeHome,
  about: normalizeAbout,
  team: normalizeTeam,
  services: normalizeServices,
};

export function normalizeSection<K extends ContentSection>(section: K, value: unknown): SiteContent[K] {
  return normalizers[section](value) as SiteContent[K];
}

/** Contact settings plus ready-to-use links and the fixed brand details — a drop-in for the old `siteConfig`. */
export function siteInfoOf(s: SiteSettings) {
  const links = contactLinks(s);
  return {
    ...s,
    name: brand.name,
    legalName: brand.legalName,
    brochure: brand.brochure,
    phoneHref: links.phoneHref,
    phone2Href: links.phone2Href,
    whatsapp: links.whatsappHref,
  };
}
export type SiteInfo = ReturnType<typeof siteInfoOf>;
