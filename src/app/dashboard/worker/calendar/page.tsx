"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { AvailabilityCard } from "@/components/dashboard/AvailabilityCard";
import { UpcomingTimeline, useWorkerJobs } from "@/components/worker/WorkerJobs";
import { Spinner } from "@/components/ui/Spinner";

/** Worker: availability (days, hours, days off) and the timeline of upcoming jobs. */
export default function WorkerCalendarPage() {
  const { profile } = useAuth();
  const jobs = useWorkerJobs();
  if (!profile) return null;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <AvailabilityCard profile={profile} />
      <section className="card p-6">
        <h2 className="mb-4 text-xl font-bold">Upcoming jobs</h2>
        {jobs.data ? (
          <UpcomingTimeline bookings={jobs.data.bookings} />
        ) : (
          <div className="grid place-items-center py-8">
            <Spinner />
          </div>
        )}
      </section>
    </div>
  );
}
