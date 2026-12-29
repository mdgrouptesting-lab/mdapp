import { View } from "react-native";
import { AvailabilityCard } from "@/components/AvailabilityCard";
import { DashboardScreen } from "@/components/Dashboard";
import { UpcomingTimeline, useWorkerJobs } from "@/components/WorkerJobs";
import { Card, Loading, T } from "@/components/ui";
import type { UserProfile } from "@/lib/types";

/** Availability (days, hours, days off) and the timeline of upcoming jobs. */
export default function WorkerCalendar() {
  return (
    <DashboardScreen roles={["worker"]} gate>
      {(p) => <Calendar profile={p} />}
    </DashboardScreen>
  );
}

function Calendar({ profile }: { profile: UserProfile }) {
  const { data } = useWorkerJobs();
  return (
    <View style={{ gap: 24 }}>
      <AvailabilityCard profile={profile} bookings={data?.bookings ?? []} />
      <Card s="p-6">
        <T accessibilityRole="header" s="mb-4 text-xl font-bold">
          Upcoming jobs
        </T>
        {data ? <UpcomingTimeline bookings={data.bookings} /> : <Loading s="py-8" />}
      </Card>
    </View>
  );
}
