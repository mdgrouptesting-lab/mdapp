import { RequireRole } from "@/components/auth/RequireRole";

/** Customers only — workers have their own dashboard. */
export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <RequireRole roles={["client"]}>{children}</RequireRole>;
}
