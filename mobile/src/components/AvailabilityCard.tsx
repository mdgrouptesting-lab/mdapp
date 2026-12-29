import { CalendarDays, Pencil, Save, Sparkles } from "lucide-react-native";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { dayLabel, describeWeek, freeHours, hoursOn, nextFreeDay, normalizeAvailability, todayYmd, type Availability, type OpenJob } from "@/lib/availability";
import { authedApi } from "@/lib/firebase";
import type { Booking } from "@/lib/trades";
import { tw } from "@/lib/tw";
import type { UserProfile } from "@/lib/types";
import { AvailabilityCalendar, HoursPicker, NextSevenDays, WeekPattern } from "./AvailabilityFields";
import { Btn, Card, Dialog, errorText, Ic, Notice, Row, T } from "./ui";

/** Open bookings → hours booked per day and number of jobs per day. */
function bookedMaps(av: Availability, jobs: OpenJob[]) {
  const hours: Record<string, number> = {};
  // full-day capacity (nowHour 0) so "booked" isn't confused with hours already gone today
  for (const [d, f] of freeHours(av, jobs, todayYmd(), 0)) {
    const used = hoursOn(av, d) - f;
    if (used > 0) hours[d] = used;
  }
  const count: Record<string, number> = {};
  for (const j of jobs) if (j.preferredDate) count[j.preferredDate] = (count[j.preferredDate] ?? 0) + 1;
  return { hours, count };
}

const Key = ({ s, label }: { s: string; label: string }) => (
  <Row style={{ gap: 6 }}>
    <View style={tw.style("h-2.5 w-2.5 rounded-full", s)} />
    <T s="text-[11px] leading-4 font-medium text-navy-500">{label}</T>
  </Row>
);

/** Worker: working week, hours, days off on a calendar and the next free day. */
export function AvailabilityCard({ profile, bookings }: { profile: UserProfile; bookings: Booking[] }) {
  const av = useMemo(() => normalizeAvailability(profile.availability), [profile.availability]);
  const jobs = useMemo<OpenJob[]>(() => bookings.filter((b) => b.status === "pending" || b.status === "accepted"), [bookings]);
  const [editing, setEditing] = useState(false);
  const { hours, count } = useMemo(() => bookedMaps(av, jobs), [av, jobs]);
  const today = todayYmd();
  const next = nextFreeDay(av, jobs);
  const special = Object.entries(av.dates).sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <Card s="p-6">
      <Row s="justify-between" style={{ gap: 12 }}>
        <Row s="flex-1" style={{ gap: 8 }}>
          <Ic i={CalendarDays} size={20} c="brand-500" />
          <T accessibilityRole="header" s="flex-1 text-xl font-bold">
            My availability
          </T>
        </Row>
        <Btn v="outline" size="sm" icon={Pencil} label="Edit" onPress={() => setEditing(true)} />
      </Row>
      <T s="mt-1 text-sm text-navy-500">{describeWeek(av)}</T>
      {!profile.availability && <Notice s="mt-4">Set your working days and hours so customers see when you are free.</Notice>}

      <View style={tw`mt-4`}>
        <NextSevenDays value={av} booked={hours} />
        <View style={[tw`mt-2 flex-row flex-wrap`, { columnGap: 16, rowGap: 4 }]}>
          <Key s="bg-brand-400" label="Working hours" />
          <Key s="bg-sky-600" label="Booked" />
          <Key s="bg-amber-400" label="Short day" />
        </View>
      </View>

      <Row s={`mt-4 rounded-2xl px-4 py-3 ${next ? "bg-emerald-50" : "bg-amber-50"}`} style={{ gap: 8 }}>
        <Ic i={Sparkles} c={next ? "emerald-800" : "amber-800"} />
        <T s={`flex-1 text-sm font-semibold ${next ? "text-emerald-800" : "text-amber-800"}`}>{next ? `Free for new work: ${dayLabel(next, today)}` : "Fully booked for now — new customers will wait"}</T>
      </Row>

      {special.length > 0 && (
        <View style={[tw`mt-4 flex-row flex-wrap`, { gap: 8 }]}>
          {special.slice(0, 5).map(([d, h]) => (
            <T key={d} s={`rounded-full px-3 py-1 text-xs font-semibold ${h === 0 ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"}`}>
              {dayLabel(d, today)} · {h === 0 ? "Day off" : `${h} hrs`}
            </T>
          ))}
          {special.length > 5 && <T s="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-600">+{special.length - 5} more</T>}
        </View>
      )}
      {editing && <AvailabilityEditor initial={av} booked={count} onClose={() => setEditing(false)} />}
    </Card>
  );
}

function AvailabilityEditor({ initial, booked, onClose }: { initial: Availability; booked: Record<string, number>; onClose: () => void }) {
  const [av, setAv] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setError("");
    if (!av.days.length) return setError("Choose at least one working day.");
    setBusy(true);
    try {
      await authedApi("/api/worker/profile", { method: "PATCH", body: { availability: av } });
      onClose();
    } catch (e) {
      setError(errorText(e, "Could not save"));
      setBusy(false);
    }
  }

  return (
    <Dialog onClose={onClose} title="My availability">
      <View style={{ gap: 28 }}>
        <View>
          <T s="text-sm font-medium text-navy-700">1. Days you work</T>
          <T s="mb-3 text-xs text-navy-500">Tap a day to switch it on or off.</T>
          <WeekPattern value={av} onChange={setAv} />
        </View>
        <View>
          <T s="mb-1.5 text-sm font-medium text-navy-700">2. Hours on a working day</T>
          <HoursPicker value={av.hours} onChange={(h) => setAv((s) => ({ ...s, hours: h }))} />
        </View>
        <View>
          <T s="text-sm font-medium text-navy-700">3. Days off & short days</T>
          <T s="mb-3 text-xs text-navy-500">Tap a date to mark a holiday, or a day you can work only a few hours.</T>
          <AvailabilityCalendar value={av} onChange={setAv} booked={booked} />
        </View>
        {!!error && <Notice type="error">{error}</Notice>}
        <Btn size="lg" icon={Save} label="Save availability" busy={busy} onPress={save} />
      </View>
    </Dialog>
  );
}
