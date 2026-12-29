import { useIsFocused } from "expo-router";
import { useEffect } from "react";
import { FullPageLoader, RequireRole } from "@/components/Dashboard";
import { replace } from "@/lib/nav";
import type { Role } from "@/lib/types";

/** Sends each member to their own side. */
export default function DashboardIndex() {
  return <RequireRole roles={["client", "worker"]}>{(p) => <Forward role={p.role} />}</RequireRole>;
}
function Forward({ role }: { role: Role }) {
  const focused = useIsFocused();
  useEffect(() => {
    if (focused) replace(role === "worker" ? "/dashboard/worker" : "/dashboard/client");
  }, [role, focused]);
  return <FullPageLoader />;
}
