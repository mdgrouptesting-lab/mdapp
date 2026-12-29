import { useLocalSearchParams } from "expo-router";
import { ArrowRight, CalendarCheck } from "lucide-react-native";
import { View } from "react-native";
import { useSiteContent } from "@/components/ContentProvider";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ServiceIcon } from "@/components/ServiceIcon";
import { Card, Gradient, Ic, Row, Screen, T, Tap } from "@/components/ui";
import { findService, findSubsection, subsectionLabel } from "@/lib/content/helpers";
import { push } from "@/lib/nav";
import { shadow, tw } from "@/lib/tw";

/** Book a site visit / service. */
export default function Booking() {
  const { service: slug = "" } = useLocalSearchParams<{ service?: string }>();
  const { services } = useSiteContent();
  const sub = slug ? findSubsection(services, slug) : undefined;
  const selected = slug ? findService(services, slug) : undefined;
  const label = sub ? subsectionLabel(sub.category, sub.subsection) : (selected?.title ?? "");

  return (
    <Screen contentContainerStyle={[tw`px-4 py-5`, { gap: 32 }]}>
      <Card s="p-6">
        <Row s="self-start rounded-full border border-brand-200 bg-brand-50 px-3 py-1" style={{ gap: 8 }}>
          <Ic i={CalendarCheck} size={14} c="brand-700" />
          <T s="text-xs font-semibold uppercase tracking-wider text-brand-700">Request a booking</T>
        </Row>
        <T accessibilityRole="header" s="mt-4 text-2xl font-bold">
          Your details
        </T>
        <T s="mb-8 mt-2 text-sm text-navy-500">Tell us how to reach you and what you need help with.</T>
        <EnquiryForm key={label} service={label} />
      </Card>

      <View style={[tw`rounded-3xl bg-navy-950 p-7`, { boxShadow: shadow.card }]}>
        <View style={tw`h-14 w-14 items-center justify-center overflow-hidden rounded-2xl`}>
          <Gradient c={selected?.accent ?? "from-brand-400 to-brand-600"} />
          {selected ? <ServiceIcon name={selected.icon} size={28} c="#fff" /> : <Ic i={CalendarCheck} size={28} c="#fff" />}
        </View>
        {selected && <T s="mt-7 text-xs font-semibold uppercase tracking-wider text-brand-300">{sub?.category.title ?? "Selected service"}</T>}
        <T s={`${selected ? "mt-2" : "mt-7"} text-2xl font-bold text-white`}>{selected?.title ?? "Choose a service"}</T>
        <T s="mt-3 text-base leading-relaxed text-navy-200">{selected?.short ?? "You can pick the right service from the form, or explore our service categories first."}</T>
        <View style={tw`mt-8 border-t border-white/10 pt-5`}>
          <T s="text-sm text-navy-300">Not sure what you need? Describe your project and we’ll help you find the right solution.</T>
          <Tap onPress={() => push("/services")} ripple="rgba(255,255,255,.2)" s="mt-3 flex-row items-center self-start rounded-lg py-1" style={{ gap: 8 }}>
            <T s="text-sm font-semibold text-brand-300">Explore all services</T>
            <Ic i={ArrowRight} c="brand-300" />
          </Tap>
        </View>
      </View>
    </Screen>
  );
}
