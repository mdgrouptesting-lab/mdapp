import { BadgeCheck, Briefcase } from "lucide-react-native";
import { View } from "react-native";
import { DashboardScreen, MembershipCard } from "@/components/Dashboard";
import { JobBoard, JobTotals, SegmentStats, UpcomingTimeline, useWorkerJobs } from "@/components/WorkerJobs";
import { JobCard, VerificationCard, WorkProfileCard } from "@/components/WorkerProfileCards";
import { B, Badge, Card, Ic, Loading, Notice, Row, T, Tap } from "@/components/ui";
import { goTab } from "@/lib/nav";
import { tw } from "@/lib/tw";
import type { UserProfile } from "@/lib/types";
import { useServiceRequests } from "@/lib/useServiceRequests";
import { isSubscriptionActive } from "@/lib/utils";

const HERE = "/dashboard/worker";

export default function WorkerDashboard() {
  return (
    <DashboardScreen roles={["worker"]} gate>
      {(p) => <Overview profile={p} />}
    </DashboardScreen>
  );
}

function Overview({ profile }: { profile: UserProfile }) {
  const jobs = useServiceRequests("assignedWorkerId", profile.uid);
  const verified = profile.verification?.status === "verified";
  const active = isSubscriptionActive(profile.subscription);
  return (
    <View style={{ gap: 32 }}>
      <View style={{ gap: 16 }}>
        <View>
          <T s="text-sm text-navy-500">Namaste,</T>
          <Row style={{ gap: 8 }}>
            <T accessibilityRole="header" s="text-3xl font-extrabold" style={{ flexShrink: 1 }}>
              {profile.name}
            </T>
            {verified && <Ic i={BadgeCheck} size={28} c="emerald-500" />}
          </Row>
          <T s="text-sm text-navy-500">{[profile.workType, profile.experience].filter(Boolean).join(" · ")}</T>
        </View>
        <Row style={{ gap: 8 }}>
          <Badge value={active ? "active" : "inactive"} />
          <Badge value={profile.verification?.status || "not_submitted"} />
        </Row>
      </View>

      <WorkHub skills={profile.skills ?? []} />
      <MembershipCard profile={profile} />
      <WorkProfileCard profile={profile} />
      <VerificationCard profile={profile} />

      <Card s="p-6">
        <Row style={{ gap: 8 }}>
          <Ic i={Briefcase} size={20} c="brand-500" />
          <T accessibilityRole="header" s="text-xl font-bold">
            My jobs
          </T>
        </Row>
        {(!active || !verified) && (
          <Notice s="mt-4">
            Jobs are assigned only to workers with an <B>active membership</B> and <B>company verification</B>.
          </Notice>
        )}
        {jobs === null ? (
          <T s="py-10 text-center text-navy-400">Loading…</T>
        ) : jobs.length === 0 ? (
          <T s="py-10 text-center text-navy-500">No jobs assigned yet. MD Group will assign work to you here.</T>
        ) : (
          <View style={[tw`mt-6`, { gap: 16 }]}>
            {jobs.map((j) => (
              <JobCard key={j.id} job={j} uid={profile.uid} />
            ))}
          </View>
        )}
      </Card>
      <T s="text-center text-xs text-navy-400">Customers pay MD Group directly. Do not collect money from customers — your payment comes from the company.</T>
    </View>
  );
}

const Heading = ({ title, link, href }: { title: string; link: string; href: string }) => (
  <Row s="justify-between">
    <T accessibilityRole="header" s="text-lg font-bold">
      {title}
    </T>
    <Tap onPress={() => goTab(href, HERE)} hitSlop={10} s="rounded-lg">
      <T s="text-sm font-semibold text-brand-700">{link}</T>
    </Tap>
  </Row>
);

/** Totals, requests per skill (and from how many areas), newest requests, upcoming timeline. */
function WorkHub({ skills }: { skills: string[] }) {
  const jobs = useWorkerJobs();
  if (!jobs.data) return <Loading />;
  return (
    <>
      <JobTotals data={jobs.data} />
      <View>
        <T accessibilityRole="header" s="mb-3 text-lg font-bold">
          My work segments
        </T>
        <SegmentStats data={jobs.data} skills={skills} />
      </View>
      <Card s="p-5">
        <Heading title="New requests" link="See all" href="/dashboard/worker/requests" />
        <JobBoard jobs={jobs} skills={skills} limit={3} showTabs={false} />
      </Card>
      <Card s="p-5" style={{ gap: 16 }}>
        <Heading title="Upcoming jobs" link="Calendar" href="/dashboard/worker/calendar" />
        <UpcomingTimeline bookings={jobs.data.bookings} limit={4} />
      </Card>
    </>
  );
}
