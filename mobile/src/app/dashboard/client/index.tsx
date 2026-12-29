import { ClipboardList, Phone, PlusCircle } from "lucide-react-native";
import { Image, View } from "react-native";
import { useSiteInfo } from "@/components/ContentProvider";
import { CustomerBookings } from "@/components/CustomerBookings";
import { DashboardScreen, MembershipCard } from "@/components/Dashboard";
import { Badge, Btn, Card, Ic, openUrl, Row, T, Tap } from "@/components/ui";
import { push } from "@/lib/nav";
import { tw } from "@/lib/tw";
import type { UserProfile } from "@/lib/types";
import { useServiceRequests } from "@/lib/useServiceRequests";
import { formatDate, isSubscriptionActive } from "@/lib/utils";

const statusText: Record<string, string> = {
  new: "Received — our team will call you soon",
  contacted: "We have contacted you",
  assigned: "A verified worker has been assigned",
  in_progress: "Work in progress",
  work_submitted: "Work done — company is verifying",
  completed: "Completed & verified",
  cancelled: "Cancelled",
};

export default function ClientDashboard() {
  return <DashboardScreen roles={["client"]}>{(p) => <Overview profile={p} />}</DashboardScreen>;
}

function Overview({ profile }: { profile: UserProfile }) {
  const info = useSiteInfo();
  const requests = useServiceRequests("clientId", profile.uid);
  const active = isSubscriptionActive(profile.subscription);
  return (
    <View style={{ gap: 32 }}>
      <View style={{ gap: 16 }}>
        <View>
          <T s="text-sm text-navy-500">Welcome back,</T>
          <T accessibilityRole="header" s="text-3xl font-extrabold">
            {profile.name} 👋
          </T>
        </View>
        {active && <Btn icon={PlusCircle} label="Report a problem" onPress={() => push("/dashboard/client/new-request")} s="self-start" />}
      </View>

      <CustomerBookings />
      <MembershipCard profile={profile} />

      <Card s="p-6">
        <Row s="justify-between">
          <Row style={{ gap: 8 }}>
            <Ic i={ClipboardList} size={20} c="brand-500" />
            <T accessibilityRole="header" s="text-xl font-bold">
              My requests
            </T>
          </Row>
          <Tap onPress={() => openUrl(info.phoneHref)} hitSlop={8} s="flex-row items-center rounded-lg py-1" style={{ gap: 6 }}>
            <Ic i={Phone} c="navy-600" />
            <T s="text-sm font-semibold text-navy-600">Help</T>
          </Tap>
        </Row>
        {requests === null ? (
          <T s="py-10 text-center text-navy-400">Loading…</T>
        ) : requests.length === 0 ? (
          <View style={tw`items-center py-12`}>
            <T s="font-semibold">No requests yet</T>
            <T s="mt-1 text-center text-sm text-navy-500">{active ? "Upload photos of any problem and choose the type — we’ll call you." : "Activate membership to report a problem."}</T>
          </View>
        ) : (
          <View style={tw`mt-6`}>
            {requests.map((r, i) => (
              <View key={r.id} style={[tw.style("py-4", i > 0 && "border-t border-navy-100"), { gap: 12 }]}>
                {!!r.images?.length && (
                  <Row>
                    {r.images.slice(0, 3).map((u, j) => (
                      <Image key={u} source={{ uri: u }} style={[tw`h-14 w-14 rounded-xl border-2 border-white`, j > 0 && { marginLeft: -12 }]} />
                    ))}
                  </Row>
                )}
                <View>
                  <T s="font-semibold">{r.problem}</T>
                  <T s="text-sm text-navy-500">{statusText[r.status] || r.status}</T>
                  {!!r.assignedWorkerName && <T s="text-xs text-navy-400">Worker: {r.assignedWorkerName}</T>}
                </View>
                <Row style={{ gap: 12 }}>
                  <Badge value={r.status} />
                  <T s="text-xs text-navy-400">{formatDate(r.createdAt)}</T>
                </Row>
              </View>
            ))}
          </View>
        )}
      </Card>
      <T s="text-center text-xs text-navy-400">Note: Please pay only MD Group for services. Do not pay workers directly.</T>
    </View>
  );
}
