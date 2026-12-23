"use client";

import { createContext, useContext, useMemo } from "react";
import { defaultContent } from "@/lib/content/defaults";
import { siteInfoOf } from "@/lib/content/helpers";
import type { SiteContent } from "@/lib/content/types";

const SiteContentContext = createContext<SiteContent>(defaultContent);

/** Makes the admin-editable website content available to client components. */
export function SiteContentProvider({ content, children }: { content: SiteContent; children: React.ReactNode }) {
  return <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>;
}

export const useSiteContent = () => useContext(SiteContentContext);

/** Contact details and links for client components (replaces the static `siteConfig`). */
export function useSiteInfo() {
  const { settings } = useSiteContent();
  return useMemo(() => siteInfoOf(settings), [settings]);
}
