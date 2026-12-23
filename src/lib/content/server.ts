import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { adminConfigured, adminDb } from "@/lib/firebase-admin";
import { defaultContent } from "./defaults";
import { normalizeSection, siteInfoOf } from "./helpers";
import { contentSections, type ContentSection, type SiteContent } from "./types";

/** Firestore collection holding one document per section: siteContent/{settings|home|about|team|services} → { data, updatedAt, updatedBy } */
export const CONTENT_COLLECTION = "siteContent";
export const CONTENT_TAG = "site-content";

/** Reads the saved content straight from Firestore (no cache). Missing sections use the defaults. */
export async function readSiteContent(): Promise<SiteContent> {
  if (!adminConfigured()) return defaultContent;
  try {
    const db = adminDb();
    const snaps = await db.getAll(...contentSections.map((s) => db.collection(CONTENT_COLLECTION).doc(s)));
    const content = { ...defaultContent } as Record<ContentSection, unknown>;
    snaps.forEach((snap, i) => {
      const section = contentSections[i];
      if (snap.exists) content[section] = normalizeSection(section, snap.data()?.data);
    });
    return content as SiteContent;
  } catch (e) {
    console.error("readSiteContent", e);
    return defaultContent;
  }
}

const cached = unstable_cache(readSiteContent, ["site-content-v1"], { tags: [CONTENT_TAG], revalidate: 3600 });

/** Website content for pages and layouts — cached, refreshed whenever an admin saves. */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    return await cached();
  } catch {
    return readSiteContent();
  }
});

/** Contact details and links for server components (replaces the static `siteConfig`). */
export const getSiteInfo = async () => siteInfoOf((await getSiteContent()).settings);
