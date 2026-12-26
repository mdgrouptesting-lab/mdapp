"use client";

import { useState } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import { useAuth } from "@/components/auth/AuthProvider";
import { WorkerPayGate } from "@/components/dashboard/WorkerPayGate";
import { cn, isSubscriptionActive } from "@/lib/utils";

/** Worker-only area. Until the ₹50 is paid every worker screen sits behind the pay pop-up. */
export default function WorkerLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole roles={["worker"]}>
      <PayGate>{children}</PayGate>
    </RequireRole>
  );
}

function PayGate({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  // keeps the pop-up open while the test checkout shows "Payment successful"
  const [paying, setPaying] = useState(false);
  const active = isSubscriptionActive(profile?.subscription);
  return (
    <>
      {profile && (!active || paying) && <WorkerPayGate onPayOpen={() => setPaying(true)} onPayClose={() => setPaying(false)} />}
      <div className={cn(!active && "pointer-events-none select-none blur-[3px]")} aria-hidden={!active}>
        {children}
      </div>
    </>
  );
}
