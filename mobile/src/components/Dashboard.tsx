import { router, useFocusEffect, useIsFocused, usePathname } from "expo-router";
import { BadgeCheck, BellRing, Briefcase, Crown, Lock, LockKeyhole, LogOut, MapPinned, Phone, UserRound, type LucideIcon } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { BackHandler, Modal, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { pricing } from "@/lib/config";
import { authedApi } from "@/lib/firebase";
import { goTab, push, replace } from "@/lib/nav";
import type { Booking } from "@/lib/trades";
import { APP_BG, tw } from "@/lib/tw";
import type { Role, UserProfile } from "@/lib/types";
import { daysLeft, formatDate, isSubscriptionActive } from "@/lib/utils";
import { useAuth } from "./AuthProvider";
import { useSiteInfo } from "./ContentProvider";
import { PayButton } from "./Payment";
import { B, Blueprint, Btn, Dots, Glow, Gradient, Ic, Notice, openUrl, Row, Screen, Spinner, T, Tap } from "./ui";

export const FullPageLoader = () => (
  <View style={[tw`flex-1 items-center justify-center`, { backgroundColor: APP_BG }]}>
    <Spinner big c="brand-500" />
  </View>
);

/** Sign out and return to the sign-in screen (or the start screen). */
export function useSignOut(to: "/login" | "/" = "/login") {
  const { logout } = useAuth();
  return async () => {
    await logout();
    if (router.canDismiss()) router.dismissAll();
    replace(to);
  };
}

/** Client-side gate. Real protection is enforced by Firestore rules + API checks. */
export function RequireRole({ roles, children }: { roles: Role[]; children: (profile: UserProfile) => React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  const pathname = usePathname();
  const focused = useIsFocused();
  const allowed = !!profile && roles.includes(profile.role);

  useEffect(() => {
    if (loading || !focused) return;
    if (!user) replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (profile && !allowed) replace(profile.role === "admin" ? "/pwa-admin" : "/dashboard");
  }, [loading, focused, user, profile, allowed, pathname]);

  if (loading || !user) return <FullPageLoader />;
  if (!profile)
    return (
      <View style={[tw`flex-1 items-center justify-center p-6`, { backgroundColor: APP_BG }]}>
        <T s="font-semibold">Setting up your account…</T>
        <T s="mt-1 text-center text-sm text-navy-500">If this takes long, finish your registration:</T>
        <Row s="mt-4" style={{ gap: 8 }}>
          <Btn v="outline" size="sm" label="I am a client" onPress={() => push("/register/client")} />
          <Btn v="outline" size="sm" label="I am a worker" onPress={() => push("/register/worker")} />
        </Row>
      </View>
    );
  return allowed ? <>{children(profile)}</> : <FullPageLoader />;
}

const clientTabs = [
  { href: "/dashboard/client", label: "Overview" },
  { href: "/dashboard/client/new-request", label: "Report problem" },
  { href: "/dashboard/profile", label: "Profile" },
];

/** Material 3 primary tabs under the top app bar (workers use the bottom bar instead). */
function ClientTabs() {
  const pathname = usePathname();
  const signOut = useSignOut();
  return (
    <View style={tw`border-b border-navy-100 bg-white`}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
        {clientTabs.map(({ href, label }) => {
          const on = pathname === href;
          return (
            <Tap key={href} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => goTab(href, pathname)} s="h-12 items-center justify-center px-4" style={{ flexGrow: 1, minWidth: 96 }}>
              <T s={`text-sm font-medium ${on ? "text-brand-700" : "text-navy-600"}`}>{label}</T>
              {on && <View style={[tw`absolute bottom-0 rounded-t-full bg-brand-600`, { left: 16, right: 16, height: 3 }]} />}
            </Tap>
          );
        })}
        <Tap onPress={signOut} s="h-12 flex-row items-center justify-center px-4" style={{ gap: 6 }}>
          <Ic i={LogOut} c="rose-600" />
          <T s="text-sm font-medium text-rose-600">Log out</T>
        </Tap>
      </ScrollView>
    </View>
  );
}

/** Signed-in screen: role check, client tabs, and (for workers) the ₹50 pay pop-up. */
export function DashboardScreen({ roles, gate = false, children }: { roles: Role[]; gate?: boolean; children: (profile: UserProfile) => React.ReactNode }) {
  return (
    <RequireRole roles={roles}>
      {(profile) => (
        <View style={{ flex: 1 }}>
          {profile.role === "client" && <ClientTabs />}
          {gate ? <PayGate profile={profile}>{children(profile)}</PayGate> : <Screen s="px-4 py-4">{children(profile)}</Screen>}
        </View>
      )}
    </RequireRole>
  );
}

function PayGate({ profile, children }: { profile: UserProfile; children: React.ReactNode }) {
  // keeps the pop-up open while the test checkout shows "Payment successful"
  const [paying, setPaying] = useState(false);
  const focused = useIsFocused();
  const active = isSubscriptionActive(profile.subscription);
  return (
    <>
      {focused && (!active || paying) && <WorkerPayGate onPayOpen={() => setPaying(true)} onPayClose={() => setPaying(false)} />}
      <View style={[{ flex: 1 }, active ? null : { filter: [{ blur: 3 }] }]} pointerEvents={active ? "auto" : "none"}>
        <Screen s="px-4 py-4">{children}</Screen>
      </View>
    </>
  );
}

const Perk = ({ icon, children }: { icon: LucideIcon; children: string }) => (
  <Row style={{ gap: 12 }}>
    <Ic i={icon} size={20} c="brand-500" />
    <T s="flex-1 text-sm text-navy-700">{children}</T>
  </Row>
);

/** Shown over the worker dashboard until the ₹50 membership is paid. */
function WorkerPayGate({ onPayOpen, onPayClose }: { onPayOpen: () => void; onPayClose: () => void }) {
  const insets = useSafeAreaInsets();
  const info = useSiteInfo();
  const signOut = useSignOut("/");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [waiting, setWaiting] = useState<Booking[]>([]);
  const plan = pricing.worker;

  // who is trying to reach the worker
  useFocusEffect(
    useCallback(() => {
      authedApi<{ items?: Booking[] }>("/api/bookings?as=worker")
        .then((d) => setWaiting((d.items ?? []).filter((b) => b.status === "pending")))
        .catch(() => {});
    }, []),
  );

  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={() => BackHandler.exitApp()}>
      <View style={tw`flex-1 items-center justify-end bg-navy-950/60`}>
        <View style={[tw`w-full overflow-hidden rounded-t-[32px] bg-white`, { maxWidth: 448, maxHeight: "94%" }]}>
          <ScrollView style={{ flexGrow: 0 }} bounces={false}>
            <View style={tw`overflow-hidden px-6 pb-8 pt-7`}>
              <Gradient c="from-brand-400 to-brand-600" />
              <Dots />
              <View style={[tw`absolute h-36 w-36 rounded-full border-white/15`, { right: -40, top: -40, borderWidth: 14 }]} />
              <View style={tw`h-16 w-16 items-center justify-center rounded-2xl border border-white/40 bg-white/20`}>
                <Ic i={LockKeyhole} size={32} c="#fff" />
              </View>
              <T accessibilityRole="header" s="mt-4 text-2xl font-bold text-white">
                Unlock your dashboard
              </T>
              <T s="mt-1 text-white/90">
                Pay <B>₹{plan.amount}</B> to see jobs and more information.
              </T>
            </View>
            <View style={[tw`p-6`, { gap: 20, paddingBottom: 24 + insets.bottom }]}>
              {waiting.length > 0 && (
                <View style={tw`rounded-2xl border border-brand-200 bg-brand-50 p-4`}>
                  <T s="font-bold">{waiting.length === 1 ? "1 customer is" : `${waiting.length} customers are`} trying to reach you</T>
                  <View style={[tw`mt-2`, { gap: 6 }]}>
                    {waiting.slice(0, 3).map((b) => (
                      <Row key={b.id} style={{ gap: 8 }}>
                        <Ic i={UserRound} c="brand-500" />
                        <T s="flex-1 text-sm text-navy-700">
                          <B>{b.customerName}</B>
                          {b.area?.label ? ` from ${b.area.label}` : ""} wants a {String(b.tradeTitle || "").toLowerCase()}
                        </T>
                      </Row>
                    ))}
                  </View>
                  <T s="mt-2 text-xs text-navy-500">Pay to see their phone, address, photos and reply.</T>
                </View>
              )}
              <View style={{ gap: 12 }}>
                <Perk icon={Briefcase}>Get jobs from MD Group in your skills</Perk>
                <Perk icon={MapPinned}>Work near you, inside your chosen area</Perk>
                <Perk icon={BellRing}>Customer details & job updates</Perk>
              </View>
              <PayButton label={`Pay ₹${plan.amount}`} onDone={(ok, text) => setMsg({ ok, text })} onOpen={onPayOpen} onClose={onPayClose} />
              <T s="-mt-2 text-center text-xs text-navy-400">
                {plan.label} · {plan.period} · secure payment by Razorpay
              </T>
              {msg && <Notice type={msg.ok ? "success" : "error"}>{msg.text}</Notice>}
              <Row s="justify-between border-t border-navy-100 pt-2">
                <Tap onPress={() => openUrl(info.phoneHref)} s="flex-row items-center rounded-lg py-2" style={{ gap: 6 }}>
                  <Ic i={Phone} c="navy-700" />
                  <T s="text-sm font-semibold text-navy-700">Need help?</T>
                </Tap>
                <Tap onPress={signOut} s="flex-row items-center rounded-lg py-2" style={{ gap: 6 }}>
                  <Ic i={LogOut} c="navy-500" />
                  <T s="text-sm font-semibold text-navy-500">Log out</T>
                </Tap>
              </Row>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function MembershipCard({ profile }: { profile: UserProfile }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [paying, setPaying] = useState(false);
  const role = profile.role === "worker" ? "worker" : "client";
  const plan = pricing[role];
  const active = isSubscriptionActive(profile.subscription);
  const left = daysLeft(profile.subscription);
  const canRenew = role === "worker" && active && left !== null && left <= 30;
  const expired = profile.subscription?.status === "expired" || (role === "worker" && !!profile.subscription?.expiresAt);

  return (
    <View style={tw.style("overflow-hidden rounded-3xl p-6", active ? "bg-navy-950" : "border-2 border-dashed border-brand-300 bg-brand-50/60")}>
      {active && <Blueprint opacity={0.4} />}
      {active && <Glow c="brand-500" size={300} opacity={0.3} style={{ right: -118, top: -118 }} />}
      <View style={{ gap: 24 }}>
        <View style={[tw`flex-row items-start`, { gap: 16 }]}>
          <View style={tw.style("h-14 w-14 items-center justify-center overflow-hidden rounded-2xl", !active && "bg-white")}>
            {active && <Gradient c="from-brand-400 to-brand-600" />}
            <Ic i={active ? Crown : Lock} size={28} c={active ? "#fff" : "brand-600"} />
          </View>
          <View style={{ flex: 1 }}>
            <T s={`text-xs font-semibold uppercase tracking-wider ${active ? "text-brand-300" : "text-brand-700"}`}>{plan.label}</T>
            {active ? (
              <>
                <Row s="mt-1" style={{ gap: 8 }}>
                  <T s="text-2xl font-bold text-white">Active</T>
                  <Ic i={BadgeCheck} size={24} c="emerald-400" />
                </Row>
                <T s="mt-1 text-sm text-navy-300">{role === "client" ? "Lifetime access — no renewal needed." : `Valid till ${formatDate(profile.subscription.expiresAt)} · ${left} days left`}</T>
              </>
            ) : (
              <>
                <T s="mt-1 text-2xl font-bold">{expired ? "Membership expired" : "Activate your membership"}</T>
                <T s="mt-1 text-sm text-navy-600">
                  Pay <B>₹{plan.amount}</B> ({plan.period}) to {role === "client" ? "report problems and get service" : "get verified and receive jobs"}.
                </T>
              </>
            )}
          </View>
        </View>
        {(!active || canRenew || paying) && (
          <PayButton label={active ? `Renew · ₹${plan.amount}` : `Pay ₹${plan.amount}`} onDone={(ok, text) => setMsg({ ok, text })} onOpen={() => setPaying(true)} onClose={() => setPaying(false)} />
        )}
      </View>
      {msg && (
        <Notice type={msg.ok ? "success" : "error"} s="mt-5">
          {msg.text}
        </Notice>
      )}
    </View>
  );
}
