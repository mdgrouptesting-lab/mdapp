"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { JobBoard, useWorkerJobs, type JobTab } from "@/components/worker/WorkerJobs";
import { Spinner } from "@/components/ui/Spinner";

/** Worker: all job requests — New (own + open jobs in the area) / Upcoming / History, filter by skill. */
export default function WorkerRequestsPage() {
  return (
    <Suspense
      fallback={
        <div className="grid place-items-center py-16">
          <Spinner />
        </div>
      }
    >
      <Requests />
    </Suspense>
  );
}

function Requests() {
  const { profile } = useAuth();
  const params = useSearchParams();
  const jobs = useWorkerJobs();
  const tab = params.get("tab");
  const initialTab: JobTab = tab === "upcoming" || tab === "history" ? tab : "new";
  if (!profile) return null;
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-extrabold app:hidden">Job requests</h1>
      <p className="mb-4 text-sm text-navy-500">Only jobs for your skills inside your work area.</p>
      <JobBoard jobs={jobs} skills={profile.skills ?? []} initialTab={initialTab} initialTrade={params.get("trade") || ""} />
    </div>
  );
}
