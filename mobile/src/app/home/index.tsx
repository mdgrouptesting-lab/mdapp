import { MapPin, MessageCircle, Pencil, Phone, ShieldCheck, Sparkles, Timer, Users, X, type LucideIcon } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";
import { CompanyServices } from "@/components/CompanyServices";
import { useSiteInfo } from "@/components/ContentProvider";
import { MapPicker } from "@/components/MapPicker";
import { TradeBadge, TradeTileArt } from "@/components/TradeArt";
import { B, Blueprint, Btn, Choice, Glow, Grid, Ic, openUrl, Row, Screen, Skeleton, Soft, T, Tap } from "@/components/ui";
import { api } from "@/lib/api";
import { push } from "@/lib/nav";
import { loadHomeArea, saveHomeArea } from "@/lib/storage";
import { trades, type GeoPoint, type TradeCounts } from "@/lib/trades";
import { shadow, tw } from "@/lib/tw";

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** Workers per trade around the chosen area. */
function useTradeCounts(area: GeoPoint | null) {
  const [data, setData] = useState<TradeCounts | null>(null);
  useEffect(() => {
    if (!area) return;
    let alive = true;
    setData(null);
    api<TradeCounts>(`/api/workers/counts?lat=${area.lat}&lng=${area.lng}`)
      .then((d) => alive && setData(d))
      .catch(() => alive && setData({ today: "", total: 0, free: 0, counts: {} }));
    return () => {
      alive = false;
    };
  }, [area]);
  return data;
}

const HeroChip = ({ icon, tone, label }: { icon: LucideIcon; tone: string; label: string }) => (
  <Row s="rounded-full border border-white/10 bg-white/10 px-2.5 py-1.5" style={{ gap: 6 }}>
    <Ic i={icon} size={14} c={tone} />
    <T s="text-[11px] leading-4 font-semibold text-white">{label}</T>
  </Row>
);

/** 1. choose your area  2. see how many workers of each trade work there  3. filter by work, tap a trade to book. */
export default function HomeSolutions() {
  const info = useSiteInfo();
  const cols = useWindowDimensions().width >= 640 ? 3 : 2;
  const [area, setArea] = useState<GeoPoint | null>(null);
  const [picking, setPicking] = useState(false);
  const [filter, setFilter] = useState<string[]>([]);
  const counts = useTradeCounts(area);

  useEffect(() => {
    void loadHomeArea().then((saved) => {
      setArea(saved);
      setPicking(!saved);
    });
  }, []);

  const pick = (p: GeoPoint) => {
    setArea(p);
    void saveHomeArea(p);
    setPicking(false);
  };
  const shown = filter.length ? trades.filter((t) => filter.includes(t.slug)) : trades;
  const c = (slug: string) => counts?.counts[slug] ?? { total: 0, free: 0 };
  // each worker counted once, even if they have several of the chosen skills
  const matching = (counts?.combos ?? []).filter((g) => g.skills.some((s) => filter.includes(s)));
  const picked = counts?.combos ? matching.reduce((n, g) => n + g.n, 0) : filter.reduce((n, s) => n + c(s).total, 0);
  const pickedFree = counts?.combos ? matching.filter((g) => g.free).reduce((n, g) => n + g.n, 0) : filter.reduce((n, s) => n + c(s).free, 0);

  return (
    <Screen>
      {/* ---------- hero ---------- */}
      <View style={tw`overflow-hidden rounded-b-[32px] bg-navy-950 px-5 pb-7 pt-4`}>
        <Blueprint />
        <Glow c="brand-500" size={350} opacity={0.35} style={{ right: -127, top: -143 }} />
        <Glow c="sky-500" size={310} opacity={0.25} style={{ left: -99, bottom: -155 }} />
        {/* house line drawing */}
        <Svg viewBox="0 0 120 100" width={128} height={112} style={{ position: "absolute", right: -8, bottom: 12 }}>
          <Path d="M10 50 60 12l50 38M22 42v50h76V42" fill="none" stroke="#fff" strokeOpacity={0.15} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M50 92V64h20v28M30 56h12v12H30zM78 56h12v12H78z" fill="none" stroke="#fff" strokeOpacity={0.15} strokeWidth={3} />
        </Svg>
        <Row s="self-start rounded-full border border-white/15 bg-white/10 px-3 py-1" style={{ gap: 6 }}>
          <Ic i={Sparkles} size={14} c="brand-200" />
          <T s="text-xs font-semibold text-brand-200">Home solutions</T>
        </Row>
        <T accessibilityRole="header" s="mt-3 text-[27px] leading-[34px] font-semibold text-white" style={{ maxWidth: 256 }}>
          What needs fixing at home?
        </T>
        <T s="mt-1.5 text-sm text-navy-200" style={{ maxWidth: 272 }}>
          Choose your area, see how many workers are near you and book one.
        </T>
        <Row s="mt-5 flex-wrap" style={{ gap: 8 }}>
          <HeroChip icon={ShieldCheck} tone="emerald-300" label="Verified workers" />
          <HeroChip icon={Timer} tone="brand-300" label="Quick call back" />
        </Row>
      </View>

      {/* ---------- 1. your area ---------- */}
      <View style={[tw`mx-4 -mt-4 rounded-3xl bg-white p-4`, { boxShadow: shadow.float }]}>
        {area && !picking ? (
          <>
            <Row style={{ gap: 12 }}>
              <View style={tw`h-11 w-11 items-center justify-center rounded-2xl bg-brand-100`}>
                <Ic i={MapPin} size={20} c="brand-700" />
              </View>
              <View style={{ flex: 1 }}>
                <T s="text-xs font-semibold uppercase tracking-wider text-navy-400">Your area</T>
                <T numberOfLines={1} s="font-semibold">
                  {area.label}
                </T>
              </View>
              <Btn v="outline" size="sm" icon={Pencil} label="Change" onPress={() => setPicking(true)} />
            </Row>
            <Row s="mt-3 rounded-2xl bg-navy-50 px-4 py-3" style={{ gap: 12 }}>
              <Ic i={Users} size={20} c="emerald-600" />
              {counts ? (
                <T s="flex-1 text-sm text-navy-700">
                  <B s="text-navy-900">{plural(counts.total, "worker")}</B> work around {area.label}
                  {counts.free > 0 && (
                    <>
                      {" "}
                      · <B s="text-emerald-700">{counts.free} free soon</B>
                    </>
                  )}
                </T>
              ) : (
                <Skeleton s="h-4 w-48 rounded bg-navy-200" />
              )}
            </Row>
          </>
        ) : (
          <>
            <View style={[tw`mb-3 flex-row items-start justify-between`, { gap: 12 }]}>
              <View style={{ flex: 1 }}>
                <T s="font-semibold">Where do you need help?</T>
                <T s="text-sm text-navy-500">Choose your town or use your location to see workers near you.</T>
              </View>
              {area && (
                <Tap onPress={() => setPicking(false)} accessibilityLabel="Close" s="h-9 w-9 items-center justify-center rounded-full">
                  <Ic i={X} size={20} />
                </Tap>
              )}
            </View>
            <MapPicker value={area} onChange={pick} />
          </>
        )}
      </View>

      <CompanyServices />

      {/* ---------- 2. filter by work ---------- */}
      <View style={tw`pt-5`}>
        <T s="px-4 text-sm font-semibold">Filter by work</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`mt-2`} contentContainerStyle={[tw`px-4 pb-1`, { gap: 8 }]}>
          <Choice on={!filter.length} label="All" onPress={() => setFilter([])} s="justify-center rounded-full border px-3.5 py-1.5" onS="border-navy-900 bg-navy-900" offS="border-navy-200 bg-white" />
          {trades.map((t) => {
            const on = filter.includes(t.slug);
            return (
              <Tap
                key={t.slug}
                accessibilityState={{ selected: on }}
                onPress={() => setFilter((f) => (on ? f.filter((x) => x !== t.slug) : [...f, t.slug]))}
                s={`flex-row items-center rounded-full border py-1 pl-1 pr-3 ${on ? "border-navy-900 bg-navy-900" : "border-navy-200 bg-white"}`}
                style={{ gap: 8 }}
              >
                <TradeBadge trade={t} size={24} />
                <T s={`text-sm font-semibold ${on ? "text-white" : "text-navy-700"}`}>{t.title}</T>
                {area && counts && <T s={`text-xs font-semibold ${on ? "text-brand-300" : "text-navy-400"}`}>{c(t.slug).total}</T>}
              </Tap>
            );
          })}
        </ScrollView>
        {filter.length > 0 && area && counts && (
          <T s="mx-4 mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <B>{plural(picked, "worker")}</B> for {shown.map((t) => t.title).join(" + ")} around {area.label}
            {pickedFree > 0 && ` · ${pickedFree} free soon`}
          </T>
        )}
      </View>

      {/* ---------- 3. trade tiles with counts ---------- */}
      <View style={tw`px-4 pt-5`}>
        <Row s="items-end justify-between">
          <T accessibilityRole="header" s="text-lg font-semibold">
            Choose a service
          </T>
          <T s="font-mono text-xs font-bold text-navy-400">{shown.length} SERVICES</T>
        </Row>
        <Grid cols={cols} gap={12} s="mt-3">
          {shown.map((t) => {
            const n = c(t.slug);
            return (
              <View key={t.slug} style={{ borderRadius: 26, boxShadow: shadow.tile }}>
                <Tap onPress={() => push(`/home/${t.slug}`)} accessibilityLabel={`${t.title}: ${t.short}`} ripple="rgba(255,255,255,.2)" s="rounded-[26px] p-3.5" style={{ aspectRatio: 1 / 1.08 }}>
                  <TradeTileArt trade={t} index={trades.indexOf(t)} />
                  <View style={tw`mt-auto`}>
                    {area && (
                      <Row s="mb-1.5 self-start rounded-full border border-white/40 bg-white/25 px-2 py-0.5" style={{ gap: 4 }}>
                        <Ic i={Users} size={12} c="#fff" />
                        <T numberOfLines={1} s="text-[11px] leading-4 font-bold text-white">
                          {!counts ? "…" : n.total ? `${plural(n.total, "worker")}${n.free ? ` · ${n.free} free` : ""}` : "None yet"}
                        </T>
                      </Row>
                    )}
                    <T s="text-[15px] leading-[19px] font-bold text-white">{t.title}</T>
                    <T numberOfLines={2} s="mt-0.5 text-[11px] leading-[15px] text-white/85">
                      {t.short}
                    </T>
                  </View>
                </Tap>
              </View>
            );
          })}
        </Grid>
      </View>

      {/* ---------- help strip ---------- */}
      <Soft s="mx-4 mt-6 flex-row items-center p-4" style={{ gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T s="font-semibold">Not sure what you need?</T>
          <T s="text-sm text-navy-500">Talk to us — we'll guide you.</T>
        </View>
        {!!info.whatsapp && (
          <Tap onPress={() => openUrl(info.whatsapp)} accessibilityLabel="WhatsApp" s="h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100">
            <Ic i={MessageCircle} size={20} c="emerald-700" />
          </Tap>
        )}
        {!!info.phoneHref && (
          <Tap onPress={() => openUrl(info.phoneHref)} accessibilityLabel="Call" s="h-12 w-12 items-center justify-center rounded-2xl bg-brand-100">
            <Ic i={Phone} size={20} c="brand-800" />
          </Tap>
        )}
      </Soft>
    </Screen>
  );
}
