import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { WorkerRegisterForm } from "@/components/auth/WorkerRegisterForm";
import { pricing } from "@/lib/config";

export const metadata: Metadata = { title: "Worker Registration" };

export default function WorkerRegisterPage() {
  return (
    <AuthShell
      title="Worker registration"
      subtitle="Join MD Group's verified workforce and get regular work."
      points={["Plumber, electrician, mason, painter & more", "Choose your work area and distance", "Jobs near you from MD Group", `₹${pricing.worker.amount} to unlock your dashboard`]}
    >
      <WorkerRegisterForm />
    </AuthShell>
  );
}
