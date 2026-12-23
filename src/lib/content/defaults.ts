import { materials, mission, projects, siteConfig, vision } from "@/lib/config";
import { brochureServices, serviceCategories, services } from "@/lib/services";
import { team } from "@/lib/team";
import type { SiteContent } from "./types";

/**
 * What the website shows until an admin edits it in Admin → Website Content.
 * Built from the original hard-coded details (config.ts, services.ts, team.ts).
 */
export const defaultContent: SiteContent = {
  settings: {
    description: siteConfig.description,
    website: siteConfig.website,
    phone: siteConfig.phone,
    phone2: siteConfig.phone2,
    whatsapp: siteConfig.whatsapp,
    email: siteConfig.email,
    address: siteConfig.address,
    branchAddress: siteConfig.branchAddress,
    licence: siteConfig.licence,
    approval: siteConfig.approval,
    hours: siteConfig.hours,
    mapEmbedUrl: siteConfig.mapEmbedUrl,
    social: { ...siteConfig.social },
    stats: siteConfig.stats.map((s) => ({ ...s })),
  },
  home: {
    badge: "Building Planner approved by AMC · Agartala, Tripura",
    headline: "We Build Strong",
    rotatingWords: ["Homes", "Foundations", "Offices", "Interiors", "Futures"],
    intro:
      "Tripura's trusted construction & interior company — building plan & estimation, 3D modeling, structural design, soil test, land surveying, supervision, construction and interiors, all from one team.",
    highlights: ["AMC-approved plans up to G+10", "Branded, tested materials", "Skilled workers from Kolkata"],
    aboutTitle: "Tripura's best construction & interior company",
    aboutText: `MD Group of Planning & Construction is a Grade-1 Building Planner approved by Agartala Municipal Corporation & Sonamura Nagar Panchayat (licence no. ${siteConfig.licence}). Maintaining our legacy of innovation in engineering and construction, we keep adding new milestones every year — building world-class infrastructure, creating new opportunities and keeping sustainability at the heart of how we work. From our offices at Dhaleswar Road No. 1, Agartala and Chowmuhani, Sepahijala, we handle everything from the first soil test to the final handover.`,
  },
  about: {
    headerTitle: "Tripura's best construction & interior company",
    headerSubtitle: "MD Group of Planning & Construction — Grade-1 Building Planner approved by Agartala Municipal Corporation & Sonamura Nagar Panchayat.",
    paragraphs: [
      `We, the MD Group of Planning & Construction, are a Grade-1 Building Planner approved by Agartala Municipal Corporation & Sonamura Nagar Panchayat, having licence number ${siteConfig.licence}.`,
      "Maintaining our legacy of innovation in engineering and construction, we continue to add new milestones with every passing year, building world-class infrastructure and creating new opportunities for everyone.",
      "MD Group has a long-standing commitment to creating responsible infrastructure. Sustainability is an integral part of our approach to business and work practices.",
    ],
    profileImage: "/brand/company-profile.jpg",
    vision,
    mission: [...mission],
    completed: { period: projects.completed.period, items: projects.completed.items.map((p) => ({ ...p })) },
    ongoing: { period: projects.ongoing.period, items: projects.ongoing.items.map((p) => ({ ...p })) },
    materials: materials.map((m) => ({ ...m })),
  },
  team: team.map((m) => ({ ...m })),
  services: {
    services: services.map((s) => ({ ...s, features: [...s.features] })),
    categories: serviceCategories.map((c) => ({ ...c, subsections: c.subsections.map((s) => ({ ...s, features: [...s.features] })) })),
    featured: brochureServices.map((b) => ({ ...b })),
  },
};
