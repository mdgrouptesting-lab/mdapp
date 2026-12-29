"use client";

import { useEffect, useState } from "react";
import { MonitorSmartphone } from "lucide-react";
import { FullPageLoader } from "@/components/auth/RequireRole";
import { isAppMode } from "@/lib/appMode";

/** The main website admin opens only on the website — never inside the PWA or the Android app. */
export function WebsiteOnly({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<"checking" | "website" | "app" | "preview">("checking");
  useEffect(() => {
    if (!isAppMode()) return setMode("website");
    let preview = false; // app design switched on in a normal browser with ?app=1
    try {
      preview = window.localStorage?.getItem("md-app-mode") === "1";
    } catch {
      /* storage unavailable */
    }
    setMode(preview ? "preview" : "app");
  }, []);

  if (mode === "checking") return <FullPageLoader />;
  if (mode === "website") return <>{children}</>;
  return (
    <div className="grid min-h-screen place-items-center bg-navy-50 p-6 text-center">
      <div className="max-w-sm rounded-3xl bg-white p-8 shadow-card">
        <MonitorSmartphone className="mx-auto h-12 w-12 text-brand-500" />
        <h1 className="mt-4 text-xl font-bold">Only on the website</h1>
        <p className="mt-2 text-sm text-navy-500">The main website admin does not open in the app. Open the website in a browser to use it.</p>
        {/* full page loads, so the app / website design is decided again */}
        {mode === "preview" && (
          <a href="/admin-main?app=0" className="btn-primary mt-6 w-full">
            Switch to the website
          </a>
        )}
        <a href="/pwa-admin" className="btn-outline mt-3 w-full">
          Open PWA admin
        </a>
      </div>
    </div>
  );
}
