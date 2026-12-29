"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ExternalLink, RotateCcw, Save } from "lucide-react";
import { PageTitle } from "@/components/admin/AdminShell";
import { AboutEditor, HomeEditor, ServicesEditor, SettingsEditor, TeamEditor } from "@/components/admin/content/sections";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { authedFetch } from "@/lib/firebase";
import type { ContentSection, SiteContent } from "@/lib/content/types";
import { cn } from "@/lib/utils";

const tabs: { key: ContentSection; label: string; preview: string }[] = [
  { key: "settings", label: "Contact & general", preview: "/contact" },
  { key: "home", label: "Home page", preview: "/" },
  { key: "about", label: "About page", preview: "/about" },
  { key: "team", label: "Team members", preview: "/#team" },
  { key: "services", label: "Services", preview: "/services" },
];

export default function ContentPage() {
  return (
    <Suspense>
      <ContentEditor />
    </Suspense>
  );
}

/** The open section is in the address (?tab=), so the sidebar can link to it. */
function ContentEditor() {
  const router = useRouter();
  const wanted = useSearchParams().get("tab");
  const tab = tabs.find((t) => t.key === wanted)?.key ?? "settings";
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  useEffect(() => {
    authedFetch("/api/admin/content")
      .then((c: SiteContent) => {
        setSaved(c);
        setDraft(structuredClone(c));
      })
      .catch((e) => setMsg({ ok: false, t: e instanceof Error ? e.message : "Could not load content" }));
  }, []);

  useEffect(() => setMsg(null), [tab]);

  const dirty = (k: ContentSection) => Boolean(saved && draft && JSON.stringify(saved[k]) !== JSON.stringify(draft[k]));
  const anyDirty = tabs.some((t) => dirty(t.key));

  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  function applySaved(k: ContentSection, data: unknown) {
    setSaved((s) => (s ? { ...s, [k]: data } : s));
    setDraft((d) => (d ? { ...d, [k]: structuredClone(data) } : d));
  }

  async function save() {
    if (!draft) return;
    setMsg(null);
    setBusy("Saving…");
    try {
      const res = await authedFetch("/api/admin/content", { method: "PUT", body: JSON.stringify({ section: tab, data: draft[tab] }) });
      applySaved(tab, res.data);
      setMsg({ ok: true, t: "Saved — the website is updated." });
    } catch (e) {
      setMsg({ ok: false, t: e instanceof Error ? e.message : "Save failed" });
    }
    setBusy("");
  }

  async function reset() {
    const label = tabs.find((t) => t.key === tab)?.label;
    if (!confirm(`Put "${label}" back to the original website content? Your edits in this section will be lost.`)) return;
    setMsg(null);
    setBusy("Resetting…");
    try {
      const res = await authedFetch(`/api/admin/content?section=${tab}`, { method: "DELETE" });
      applySaved(tab, res.data);
      setMsg({ ok: true, t: "Back to the original content." });
    } catch (e) {
      setMsg({ ok: false, t: e instanceof Error ? e.message : "Reset failed" });
    }
    setBusy("");
  }

  const current = tabs.find((t) => t.key === tab)!;
  const set = <K extends ContentSection>(k: K) => (v: SiteContent[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  return (
    <div className="max-w-4xl pb-28">
      <PageTitle title="Website settings" subtitle="Edit services, team photos, the home-page tagline, phone numbers and the about page. Changes go live when you save." />

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => router.replace(`/admin-main/content?tab=${t.key}`)}
            className={cn("flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition", tab === t.key ? "bg-navy-900 text-white" : "bg-white text-navy-700 shadow-sm hover:bg-navy-100")}
          >
            {t.label}
            {dirty(t.key) && <span className="h-2 w-2 rounded-full bg-brand-500" aria-label="unsaved changes" />}
          </button>
        ))}
      </div>

      {!draft ? (
        msg ? <Alert type="error">{msg.t}</Alert> : <div className="grid place-items-center py-20"><Spinner /></div>
      ) : (
        <>
          {tab === "settings" && <SettingsEditor value={draft.settings} onChange={set("settings")} />}
          {tab === "home" && <HomeEditor value={draft.home} onChange={set("home")} />}
          {tab === "about" && <AboutEditor value={draft.about} onChange={set("about")} />}
          {tab === "team" && <TeamEditor value={draft.team} onChange={set("team")} />}
          {tab === "services" && <ServicesEditor value={draft.services} onChange={set("services")} />}

          {/* save bar */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-100 bg-white/95 backdrop-blur lg:left-64">
            <div className="flex max-w-4xl flex-wrap items-center gap-3 px-4 py-3 md:px-8">
              <button type="button" onClick={save} disabled={!!busy || !dirty(tab)} className="btn-primary">
                {busy ? <Spinner /> : <Save className="h-4 w-4" />} Save {current.label.toLowerCase()}
              </button>
              <button type="button" onClick={() => saved && applySaved(tab, saved[tab])} disabled={!!busy || !dirty(tab)} className="btn-outline">
                Undo changes
              </button>
              <a href={current.preview} target="_blank" rel="noopener" className="btn-outline">
                <ExternalLink className="h-4 w-4" /> View page
              </a>
              <button type="button" onClick={reset} disabled={!!busy} className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-navy-400 hover:text-rose-600">
                <RotateCcw className="h-3.5 w-3.5" /> Reset to original
              </button>
              {msg && <Alert type={msg.ok ? "success" : "error"} className="w-full py-2">{msg.t}</Alert>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
