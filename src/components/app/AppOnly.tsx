"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Smartphone } from "lucide-react";
import { FullPageLoader } from "@/components/auth/RequireRole";
import { isAppMode } from "@/lib/appMode";

/** Customer and worker accounts exist only in the app. On the website these pages say so instead. */
export function AppOnly({ children }: { children: React.ReactNode }) {
  const [app, setApp] = useState<boolean | null>(null);
  useEffect(() => setApp(isAppMode()), []);
  if (app === null) return <FullPageLoader />;
  if (app) return <>{children}</>;
  return (
    <div className="grid min-h-screen place-items-center bg-navy-50 p-6 text-center">
      <div className="max-w-sm rounded-3xl bg-white p-8 shadow-card">
        <Smartphone className="mx-auto h-12 w-12 text-brand-500" />
        <h1 className="mt-4 text-xl font-bold">This is in the MD Group app</h1>
        <p className="mt-2 text-sm text-navy-500">Booking a worker and finding work happen in the app. On your phone, open the browser menu and choose “Install app” or “Add to Home screen”.</p>
        <Link href="/" className="btn-primary mt-6 w-full">
          Back to the website
        </Link>
      </div>
    </div>
  );
}
