import { Check, ChevronRight } from "@/lib/icons";
import { useRef, useState, type ComponentRef } from "react";
import { ScrollView, View } from "react-native";
import { useSiteContent } from "@/components/ContentProvider";
import { ServiceIcon } from "@/components/ServiceIcon";
import { Hex, Ic, Row, T, Tap } from "@/components/ui";
import { push } from "@/lib/nav";
import { shadow, tw } from "@/lib/tw";

const pad = (n: number) => String(n).padStart(2, "0");

/** Services: filter chips + grouped list. */
export default function Services() {
  const categories = useSiteContent().services.categories;
  const [filter, setFilter] = useState("all");
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const shown = filter === "all" ? categories : categories.filter((c) => c.slug === filter);

  return (
    <View style={{ flex: 1 }}>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[tw`px-4 py-3`, { gap: 8 }]}>
          {[{ slug: "all", title: "All" }, ...categories].map((chip) => {
            const on = filter === chip.slug;
            return (
              <Tap
                key={chip.slug}
                accessibilityState={{ selected: on }}
                onPress={() => {
                  setFilter(chip.slug);
                  list.current?.scrollTo({ y: 0, animated: false });
                }}
                s={`h-8 flex-row items-center rounded-lg border px-3 ${on ? "border-brand-200 bg-brand-200" : "border-navy-200 bg-white"}`}
                style={{ gap: 6 }}
              >
                {on && <Ic i={Check} c="brand-900" />}
                <T s={`text-sm font-medium ${on ? "text-brand-900" : "text-navy-700"}`}>{chip.title}</T>
              </Tap>
            );
          })}
        </ScrollView>
      </View>
      <ScrollView ref={list} showsVerticalScrollIndicator={false} contentContainerStyle={tw`pb-6`}>
        {shown.map((category) => {
          const even = categories.indexOf(category) % 2 === 0;
          return (
            <View key={category.slug} style={tw`px-2 pt-2`}>
              <Row s="px-3 py-2" style={{ gap: 12 }}>
                <Hex w={44} h={40} bg={even ? "navy-800" : "brand-500"}>
                  <ServiceIcon name={category.icon} size={20} c={even ? "brand-300" : "#fff"} />
                </Hex>
                <View style={{ flex: 1 }}>
                  <T accessibilityRole="header" numberOfLines={1} s="text-base font-medium">
                    {category.title}
                  </T>
                  <T numberOfLines={1} s="text-xs text-navy-500">
                    {category.short}
                  </T>
                </View>
                <T s="rounded-full bg-navy-100 px-2 py-0.5 font-mono text-[11px] leading-4 font-bold text-navy-700">{pad(category.subsections.length)}</T>
              </Row>
              <View style={[tw`rounded-3xl bg-white`, { boxShadow: shadow.tiny }]}>
                <View style={tw`overflow-hidden rounded-3xl`}>
                  {category.subsections.map((sub, i) => (
                    <Tap key={sub.slug} onPress={() => push(`/home/request?service=${encodeURIComponent(sub.slug)}`)} s={`flex-row items-center px-4 py-3 ${i ? "border-t border-navy-50" : ""}`} style={{ gap: 16 }}>
                      <View style={tw`h-10 w-10 items-center justify-center rounded-xl bg-navy-50`}>
                        <T s="font-mono text-xs font-bold text-navy-600">{pad(i + 1)}</T>
                      </View>
                      <View style={{ flex: 1 }}>
                        <T numberOfLines={1} s="text-base font-medium">
                          {sub.title}
                        </T>
                        <T numberOfLines={1} s="mt-0.5 text-sm text-navy-500">
                          {sub.short}
                        </T>
                      </View>
                      <Ic i={ChevronRight} size={20} c="navy-400" />
                    </Tap>
                  ))}
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
