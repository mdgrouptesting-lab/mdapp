import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { defaultContent } from "@/lib/content/defaults";
import { normalizeSection, siteInfoOf } from "@/lib/content/helpers";
import { contentSections, type SiteContent } from "@/lib/content/types";

const KEY = "md-content";
const Ctx = createContext<SiteContent>(defaultContent);

function normalize(raw: unknown): SiteContent {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(contentSections.map((s) => [s, r[s] === undefined ? defaultContent[s] : normalizeSection(s, r[s])])) as SiteContent;
}

/** Admin-editable content (services, phone, WhatsApp…): built-in defaults → last saved copy → live from the website. */
export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  useEffect(() => {
    let live = false;
    AsyncStorage.getItem(KEY)
      .then((v) => v && !live && setContent(normalize(JSON.parse(v))))
      .catch(() => {});
    api("/api/content")
      .then((d) => {
        live = true;
        setContent(normalize(d));
        return AsyncStorage.setItem(KEY, JSON.stringify(d));
      })
      .catch(() => {});
  }, []);
  return <Ctx.Provider value={content}>{children}</Ctx.Provider>;
}

export const useSiteContent = () => useContext(Ctx);
export function useSiteInfo() {
  const { settings } = useSiteContent();
  return useMemo(() => siteInfoOf(settings), [settings]);
}
