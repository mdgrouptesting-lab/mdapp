import { useLocalSearchParams } from "expo-router";
import { DashboardScreen } from "@/components/Dashboard";
import { JobBoard, useWorkerJobs, type JobTab } from "@/components/WorkerJobs";
import { T } from "@/components/ui";

/** All job requests — New (own + open jobs in the area) / Upcoming / History, filter by skill. */
export default function WorkerRequests() {
  return (
    <DashboardScreen roles={["worker"]} gate>
      {(p) => <Board skills={p.skills ?? []} />}
    </DashboardScreen>
  );
}

function Board({ skills }: { skills: string[] }) {
  const { tab, trade = "" } = useLocalSearchParams<{ tab?: string; trade?: string }>();
  const jobs = useWorkerJobs();
  const initialTab: JobTab = tab === "upcoming" || tab === "history" ? tab : "new";
  return (
    <>
      <T s="mb-4 text-sm text-navy-500">Only jobs for your skills inside your work area.</T>
      <JobBoard jobs={jobs} skills={skills} initialTab={initialTab} initialTrade={trade} />
    </>
  );
}
