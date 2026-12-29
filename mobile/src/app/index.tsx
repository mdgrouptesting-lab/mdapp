import { ArrowRight } from "lucide-react-native";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AdminLogin } from "@/components/AuthForms";
import { useAuth } from "@/components/AuthProvider";
import { HomeGraphic, WorkGraphic } from "@/components/LandingArt";
import { Blueprint, Gradient, Ic, LogoMark, Row, T } from "@/components/ui";
import { siteConfig } from "@/lib/config";
import { push } from "@/lib/nav";
import { saveSide, type Side } from "@/lib/storage";
import { APP_BG, tw } from "@/lib/tw";

function Choice({ side, href, title, subtitle, circle, children }: { side: Side; href: string; title: string; subtitle: string; circle: string; children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.6, height * 0.31, 272);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={() => {
        void saveSide(side);
        push(href);
      }}
      style={({ pressed }) => [tw`items-center`, pressed && { transform: [{ scale: 0.95 }] }]}
    >
      <View style={{ width: size, height: size, borderRadius: size / 2, boxShadow: "0 0 0 8px #fff, 0 18px 40px -12px rgba(13,27,56,.45)" }}>
        <View style={{ flex: 1, borderRadius: size / 2, overflow: "hidden", padding: size * 0.09 }}>
          <Gradient c={circle} />
          <Blueprint opacity={0.3} />
          {children}
        </View>
      </View>
      <T s="mt-4 text-center text-lg leading-snug font-semibold" style={{ maxWidth: 272 }}>
        {title}
      </T>
      <Row s="mt-1" style={{ gap: 4 }}>
        <T s="text-sm font-medium text-brand-700">{subtitle}</T>
        <Ic i={ArrowRight} c="brand-700" />
      </Row>
    </Pressable>
  );
}

/** Start screen: two big choices — find work, or get help at home. */
export default function Landing() {
  const { profile } = useAuth();
  const insets = useSafeAreaInsets();
  const tablet = useWindowDimensions().width >= 640;
  const worker = profile?.role === "worker";
  return (
    <ScrollView style={{ backgroundColor: APP_BG }} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 20 + insets.top, paddingBottom: 20 + insets.bottom }}>
      <Row s="justify-center" style={{ gap: 10 }}>
        <LogoMark size={40} />
        <T s="font-display text-lg">{siteConfig.name}</T>
      </Row>
      <T accessibilityRole="header" s="mt-5 text-center text-2xl font-semibold">
        How can we help you?
      </T>
      <View style={[tw`flex-1 items-center justify-evenly py-4`, { gap: 24, flexDirection: tablet ? "row" : "column" }]}>
        <Choice side="worker" href={worker ? "/dashboard/worker" : "/register/worker"} title="Looking for a job / construction work" subtitle={worker ? "Open my jobs" : "Join as a worker"} circle="from-brand-400 to-brand-600">
          <WorkGraphic />
        </Choice>
        <Choice side="client" href="/home" title="Need help with home solutions" subtitle="Construction, repair & interiors" circle="from-navy-700 to-navy-950">
          <HomeGraphic />
        </Choice>
      </View>
      {!profile && (
        <Row s="justify-center">
          <T s="text-sm text-navy-500">Already a member? </T>
          <Pressable accessibilityRole="link" hitSlop={12} onPress={() => push("/login")}>
            <T s="text-sm font-semibold">Sign in</T>
          </Pressable>
        </Row>
      )}
      <View style={tw`mt-3`}>
        <AdminLogin />
      </View>
    </ScrollView>
  );
}
