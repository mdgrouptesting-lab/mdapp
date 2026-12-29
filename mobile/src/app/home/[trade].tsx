import { useLocalSearchParams } from "expo-router";
import { BadgeCheck, Briefcase, CalendarCheck, CalendarPlus, Clock, MapPin, Navigation, SearchX, Send, type LucideIcon } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { MapPicker } from "@/components/MapPicker";
import { NotFound } from "@/components/NotFound";
import { TradeBadge } from "@/components/TradeArt";
import { TradeHeader } from "@/components/TradeHeader";
import { Btn, errorText, Gradient, Ic, Loading, Notice, Row, Screen, Soft, Sp, T, Tap } from "@/components/ui";
import { api } from "@/lib/api";
import { dayLabel } from "@/lib/availability";
import { push } from "@/lib/nav";
import { loadHomeArea, saveHomeArea } from "@/lib/storage";
import { tradeBySlug, type GeoPoint, type PublicWorker, type Trade } from "@/lib/trades";
import { shadow, tw } from "@/lib/tw";

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

const Fact = ({ icon, children }: { icon: LucideIcon; children: React.ReactNode }) => (
  <Row style={{ gap: 4 }}>
    <Ic i={icon} size={14} c="brand-500" />
    <T s="text-xs font-medium text-navy-600">{children}</T>
  </Row>
);

function WorkerCard({ w, trade, area, today }: { w: PublicWorker; trade: Trade; area: GeoPoint; today?: string }) {
  const others = w.skills.filter((s) => s !== trade.slug).map(tradeBySlug).filter((t): t is Trade => Boolean(t));
  const free = w.nextFree ? dayLabel(w.nextFree, today) : "";
  const tone = !free ? "amber" : free === "Today" ? "emerald" : "sky";
  return (
    <View style={[tw`rounded-3xl bg-white`, { boxShadow: shadow.soft }]}>
      <View style={[tw`flex-row p-4`, { gap: 16 }]}>
        <View style={tw`h-16 w-16`}>
          <View style={tw`h-16 w-16 items-center justify-center overflow-hidden rounded-2xl`}>
            <Gradient c={trade.tile} />
            <T s="text-xl font-bold text-white">{initials(w.name) || "W"}</T>
          </View>
          {w.verified && (
            <View style={[tw`absolute h-6 w-6 items-center justify-center rounded-full bg-white`, { right: -6, bottom: -6, boxShadow: shadow.sm }]}>
              <Ic i={BadgeCheck} size={20} c="emerald-500" />
            </View>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <T numberOfLines={1} s="text-base font-semibold">
            {w.name}
          </T>
          <T s="text-sm text-navy-500">
            {trade.title}
            {w.verified && <Sp s="font-semibold text-emerald-600"> · Verified</Sp>}
          </T>
          <View style={[tw`mt-2 flex-row flex-wrap`, { columnGap: 12, rowGap: 4 }]}>
            {!!w.experience && <Fact icon={Briefcase}>{w.experience}</Fact>}
            {w.distanceKm !== null && <Fact icon={Navigation}>{w.distanceKm < 1 ? "Under 1 km" : `${w.distanceKm} km`} away</Fact>}
            {!!w.areaLabel && (
              <Fact icon={MapPin}>
                {w.areaLabel}
                {w.radiusKm ? ` · ${w.radiusKm} km` : ""}
              </Fact>
            )}
            {!!w.week && <Fact icon={Clock}>{w.week}</Fact>}
          </View>
          {w.nextFree !== undefined && (
            <Row s={`mt-2 self-start rounded-full px-2.5 py-1 bg-${tone}-50`} style={{ gap: 6 }}>
              <Ic i={CalendarCheck} size={14} c={`${tone}-700`} />
              <T s={`text-xs font-bold text-${tone}-700`}>{!free ? "Fully booked right now" : free === "Today" ? "Free today" : `Next free: ${free}`}</T>
            </Row>
          )}
        </View>
      </View>
      {!!w.about && (
        <T numberOfLines={2} s="px-4 text-sm text-navy-600">
          {w.about}
        </T>
      )}
      {others.length > 0 && (
        <View style={[tw`flex-row flex-wrap px-4 pt-3`, { gap: 6 }]}>
          {others.map((t) => (
            <Row key={t.slug} s="rounded-full bg-navy-50 py-0.5 pl-0.5 pr-2.5" style={{ gap: 7 }}>
              <TradeBadge trade={t} size={20} />
              <T s="text-[11px] leading-4 font-semibold text-navy-700">{t.title}</T>
            </Row>
          ))}
        </View>
      )}
      <Row s="mt-4 border-t border-navy-50 px-4 py-3" style={{ gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T s="text-[11px] leading-4 font-semibold uppercase tracking-wider text-navy-400">Starting charge</T>
          {w.visitCharge ? <T s="text-lg font-bold">₹{w.visitCharge}</T> : <T s="text-sm font-semibold text-navy-600">On inspection</T>}
        </View>
        <Btn
          icon={CalendarPlus}
          label="Book"
          onPress={() => push(`/home/book?worker=${encodeURIComponent(w.uid)}&trade=${trade.slug}&lat=${area.lat}&lng=${area.lng}&area=${encodeURIComponent(area.label)}`)}
        />
      </Row>
    </View>
  );
}

/** Choose your area, then see workers for this trade who work there. */
export default function FindWorkers() {
  const { trade: slug } = useLocalSearchParams<{ trade: string }>();
  const trade = tradeBySlug(slug ?? "");
  const [area, setArea] = useState<GeoPoint | null>(null);
  const [workers, setWorkers] = useState<PublicWorker[] | null>(null);
  const [today, setToday] = useState<string | undefined>();
  const [error, setError] = useState("");

  useEffect(() => void loadHomeArea().then(setArea), []);

  useEffect(() => {
    if (!area || !trade) return;
    let alive = true;
    setWorkers(null);
    setError("");
    api<{ workers: PublicWorker[]; today?: string }>(`/api/workers?trade=${trade.slug}&lat=${area.lat}&lng=${area.lng}`)
      .then((d) => {
        if (!alive) return;
        setToday(d.today);
        setWorkers(d.workers);
      })
      .catch((e) => {
        if (!alive) return;
        setError(errorText(e, "Could not load workers"));
        setWorkers([]);
      });
    return () => {
      alive = false;
    };
  }, [area, trade]);

  if (!trade) return <NotFound />;
  const name = trade.title.toLowerCase();
  return (
    <Screen>
      <TradeHeader trade={trade} eyebrow="Find a worker near you" />
      <Soft s="mx-4 mt-5 p-4">
        <Row s="mb-3" style={{ gap: 8 }}>
          <Ic i={MapPin} c="brand-500" />
          <T s="flex-1 text-sm font-semibold">{area ? `Your area: ${area.label}` : "Where do you need the work done?"}</T>
        </Row>
        <MapPicker
          value={area}
          onChange={(p) => {
            setArea(p);
            void saveHomeArea(p);
          }}
        />
      </Soft>

      <View style={tw`px-4 pt-6`}>
        {!area ? (
          <T s="px-2 py-6 text-center text-sm text-navy-500">Choose your town, use your location, or tap the map to see workers near you.</T>
        ) : workers === null ? (
          <Loading s="py-12" />
        ) : (
          <>
            {!!error && (
              <Notice type="error" s="mb-3">
                {error}
              </Notice>
            )}
            {!error && (
              <T accessibilityRole="header" s="mb-3 text-lg font-semibold">
                {workers.length ? `${workers.length} ${workers.length === 1 ? "worker" : "workers"} near ${area.label}` : "No workers here yet"}
              </T>
            )}
            {workers.length > 0 ? (
              <View style={{ gap: 12 }}>
                {workers.map((w) => (
                  <WorkerCard key={w.uid} w={w} trade={trade} area={area} today={today} />
                ))}
              </View>
            ) : (
              !error && (
                <View style={tw`items-center rounded-3xl border-2 border-dashed border-navy-200 bg-white px-6 py-8`}>
                  <Ic i={SearchX} size={40} c="navy-300" />
                  <T s="mt-3 text-center font-semibold">
                    No {name} has registered for {area.label} yet
                  </T>
                  <T s="mt-1 text-center text-sm text-navy-500">Try a nearby town — or send your request and MD Group will find someone for you.</T>
                </View>
              )
            )}
            <Tap onPress={() => push(`/home/request?trade=${trade.slug}`)} ripple="rgba(255,255,255,.2)" s="mt-4 flex-row items-center justify-center rounded-2xl bg-navy-900 px-4 py-3.5" style={{ gap: 8 }}>
              <Ic i={Send} c="#fff" />
              <T s="text-sm font-semibold text-white" style={{ flexShrink: 1 }}>
                Let MD Group find a {name} for me
              </T>
            </Tap>
          </>
        )}
      </View>
    </Screen>
  );
}
