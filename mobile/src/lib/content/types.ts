import type { Service, ServiceCategory } from "@/lib/services";
import type { TeamMember } from "@/lib/team";

export type Stat = { prefix: string; value: number; suffix: string; label: string };

/** Company name, contact details and footer info. */
export type SiteSettings = {
  description: string;
  website: string;
  phone: string;
  phone2: string;
  /** a WhatsApp number (e.g. +91 96129 09791) or a full https://wa.me/… link */
  whatsapp: string;
  email: string;
  address: string;
  branchAddress: string;
  licence: string;
  approval: string;
  hours: string;
  mapEmbedUrl: string;
  social: { facebook: string; instagram: string; youtube: string; linkedin: string };
  stats: Stat[];
};

/** Texts on the home page (website hero + about preview). */
export type HomeContent = {
  badge: string;
  headline: string;
  rotatingWords: string[];
  intro: string;
  highlights: string[];
  aboutTitle: string;
  aboutText: string;
};

export type Project = { client: string; floors: string; place: string };
export type Material = { item: string; spec: string };

export type AboutContent = {
  headerTitle: string;
  headerSubtitle: string;
  paragraphs: string[];
  profileImage: string;
  vision: string;
  mission: string[];
  completed: { period: string; items: Project[] };
  ongoing: { period: string; items: Project[] };
  materials: Material[];
};

export type ServicesContent = {
  /** the main service pages (/services/construction, …) */
  services: Service[];
  /** service categories with their sub-services (home cards, menu, booking) */
  categories: ServiceCategory[];
  /** services listed on /services, in the footer and the home-page ticker */
  featured: { title: string; slug: string }[];
};

export type SiteContent = {
  settings: SiteSettings;
  home: HomeContent;
  about: AboutContent;
  team: TeamMember[];
  services: ServicesContent;
};

export type ContentSection = keyof SiteContent;
export const contentSections: ContentSection[] = ["settings", "home", "about", "team", "services"];
