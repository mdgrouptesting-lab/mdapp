"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAppMode } from "@/lib/appMode";

/** App-only screens: on the normal website, go to `to` instead. */
export function WebsiteRedirect({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    if (!isAppMode()) router.replace(to);
  }, [router, to]);
  return null;
}
