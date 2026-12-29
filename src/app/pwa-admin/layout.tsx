import type { Metadata } from "next";
import { PwaAdminShell } from "@/components/pwa-admin/PwaAdminShell";

export const metadata: Metadata = { title: "PWA Admin", robots: { index: false } };

export default function PwaAdminLayout({ children }: { children: React.ReactNode }) {
  return <PwaAdminShell>{children}</PwaAdminShell>;
}
