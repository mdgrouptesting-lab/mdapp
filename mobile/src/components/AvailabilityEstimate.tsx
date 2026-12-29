import { CalendarClock, Hourglass, Users, type LucideIcon } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { api } from "@/lib/api";
import { dayLabel, jobHoursFor, type AvailabilityEstimate as Estimate } from "@/lib/availability";
import type { GeoPoint, Trade } from "@/lib/trades";
import { tw } from "@/lib/tw";
import { B, Grid, Ic, Skeleton, T } from "./ui";

const Tile = ({ icon, tone, value, label }: { icon: LucideIcon; tone: string; value: string | number; label: string }) => (
  <View style={tw`flex-1 items-center rounded-2xl bg-${tone}-50 px-1 py-3`}>
    <Ic i={icon} size={20} c={`${tone}-600`} />
    <T numberOfLines={1} adjustsFontSizeToFit s="mt-1 text-xl font-extrabold">
      {value}
    </T>
    <T s="text-center text-[11px] leading-tight font-medium text-navy-500">{label}</T>
  </View>
);

/** After a request: roughly how many workers are free near the customer and the earliest expected visit. */
export function AvailabilityEstimate({ trade, area, workerId }: { trade: Trade; area: GeoPoint | null; workerId?: string }) {
  const [est, setEst] = useState<Estimate | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    const q = [`trade=${trade.slug}`, area && `lat=${area.lat}&lng=${area.lng}`, workerId && `worker=${encodeURIComponent(workerId)}`].filter(Boolean).join("&");
    api<Estimate>(`/api/availability?${q}`)
      .then((d) => alive && setEst(d))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [trade.slug, area, workerId]);

  if (failed) return null;
  const where = area?.label ? ` near ${area.label}` : "";
  const hours = jobHoursFor(trade.slug);

  return (
    <View style={tw`mt-5 w-full rounded-3xl bg-navy-50/60 p-5`}>
      <T s="text-xs font-semibold uppercase tracking-wider text-navy-400">Availability{where}</T>
      {!est ? (
        <Grid cols={3} gap={8} s="mt-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} s="h-20 rounded-2xl bg-navy-100" />
          ))}
        </Grid>
      ) : (
        <>
          {est.worker && (
            <T s="mt-2 text-sm text-navy-700">
              <B>{est.worker.name}</B> is next free: <B>{est.worker.nextFree ? dayLabel(est.worker.nextFree, est.today) : "after the current bookings"}</B>
            </T>
          )}
          {est.total === 0 ? (
            <T s="mt-2 text-sm text-navy-600">
              No {trade.title.toLowerCase()} has registered{where} yet. MD Group will arrange one for you — usually within <B>1–2 days</B>.
            </T>
          ) : (
            <>
              <Grid cols={3} gap={8} s="mt-3">
                <Tile icon={Users} tone="emerald" value={est.freeSoon || est.total} label={est.freeSoon ? "available soon" : "registered nearby"} />
                <Tile icon={CalendarClock} tone="sky" value={est.next ? dayLabel(est.next, est.today) : "Soon"} label="earliest visit" />
                <Tile icon={Hourglass} tone="amber" value={hours >= 8 ? "1 day +" : `~${hours} hrs`} label="usual job time" />
              </Grid>
              <T s="mt-3 text-xs text-navy-400">
                Approx. — {est.total} {est.total === 1 ? "worker" : "workers"} for {trade.title.toLowerCase()}
                {where}, based on their working hours and current bookings.
              </T>
            </>
          )}
        </>
      )}
    </View>
  );
}
