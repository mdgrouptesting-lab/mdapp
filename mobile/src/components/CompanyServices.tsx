import { ChevronDown, ChevronRight, X } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { push } from "@/lib/nav";
import { shadow, tw } from "@/lib/tw";
import { useSiteContent } from "./ContentProvider";
import { ServiceIcon } from "./ServiceIcon";
import { Blueprint, Gradient, Hex, Ic, Row, T, Tap } from "./ui";

/** MD Group's own services for customers: tap one to see its sub-services, tap a sub-service to request it. */
export function CompanyServices() {
  const { categories } = useSiteContent().services;
  const [open, setOpen] = useState("");
  const active = categories.find((c) => c.slug === open);
  if (!categories.length) return null;
  return (
    <View style={tw`pt-6`}>
      <Row s="items-end justify-between px-4">
        <View style={{ flex: 1 }}>
          <T accessibilityRole="header" s="text-lg font-semibold">
            MD Group services
          </T>
          <T s="text-sm text-navy-500">Choose one to see everything it includes.</T>
        </View>
        <T s="font-mono text-xs font-bold text-navy-400">{categories.length} SERVICES</T>
      </Row>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[tw`px-4 py-3`, { gap: 12 }]}>
        {categories.map((c, i) => {
          const on = c.slug === open;
          return (
            <View key={c.slug} style={{ borderRadius: 24, boxShadow: on ? "0 0 0 4px #ffd98f" : undefined }}>
              <Tap accessibilityState={{ expanded: on }} onPress={() => setOpen(on ? "" : c.slug)} ripple="rgba(255,255,255,.2)" s="w-36 rounded-3xl p-3.5">
                <Gradient c={i % 2 ? "from-orange-500 to-orange-700" : "from-navy-600 to-navy-900"} />
                <Blueprint opacity={0.4} />
                <Hex w={48} h={44} bg={i % 2 ? "navy-900" : "brand-500"}>
                  <ServiceIcon name={c.icon} size={20} c={i % 2 ? "brand-300" : "#fff"} />
                </Hex>
                <T numberOfLines={1} s="mt-3 text-[15px] leading-5 font-bold text-white">
                  {c.title}
                </T>
                <Row s="mt-0.5 justify-between">
                  <T s="text-[11px] leading-4 text-white/85">{c.subsections.length} services</T>
                  <Ic i={ChevronDown} c="#fff" style={{ transform: [{ rotate: on ? "180deg" : "0deg" }] }} />
                </Row>
              </Tap>
            </View>
          );
        })}
      </ScrollView>
      {active && (
        <View style={[tw`mx-4 rounded-3xl bg-white p-2`, { boxShadow: shadow.soft }]}>
          <View style={[tw`flex-row items-start px-3 py-2`, { gap: 12 }]}>
            <View style={{ flex: 1 }}>
              <T s="font-semibold">{active.title}</T>
              <T s="text-sm text-navy-500">{active.short}</T>
            </View>
            <Tap onPress={() => setOpen("")} accessibilityLabel="Close" s="h-9 w-9 items-center justify-center rounded-full">
              <Ic i={X} size={20} />
            </Tap>
          </View>
          {active.subsections.map((s, i) => (
            <Tap key={s.slug} onPress={() => push(`/home/request?service=${encodeURIComponent(s.slug)}`)} s="flex-row items-center rounded-2xl px-3 py-2.5" style={{ gap: 12 }}>
              <T s="font-mono text-xs font-bold text-brand-600">{String(i + 1).padStart(2, "0")}</T>
              <View style={{ flex: 1 }}>
                <T numberOfLines={1} s="text-sm font-semibold">
                  {s.title}
                </T>
                <T numberOfLines={1} s="text-xs text-navy-500">
                  {s.short}
                </T>
              </View>
              <Ic i={ChevronRight} c="navy-400" />
            </Tap>
          ))}
        </View>
      )}
    </View>
  );
}
