"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** App-only screens: on the normal website, go to `to` instead. */
export function WebsiteRedirect({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    if (!document.documentElement.classList.contains("app-mode")) router.replace(to);
  }, [router, to]);
  return null;
}
