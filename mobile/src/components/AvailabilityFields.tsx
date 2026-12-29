import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { addDays, dayLabel, hourOptions, hoursOn, shortDayOptions, todayYmd, weekdayOf, weekdayShort, weekOrder, type Availability } from "@/lib/availability";
import { tw } from "@/lib/tw";
import { Choice, Grid, Ic, Row, T, Tap } from "./ui";

const barPct = (h: number) => (h <= 0 ? 0 : Math.max(14, Math.min(100, (h / 12) * 100)));

/** The normal week as a small bar chart — tap a day to switch it on / off. */
export function WeekPattern({ value, onChange }: { value: Availability; onChange: (v: Availability) => void }) {
  return (
    <Grid cols={7} gap={6}>
      {weekOrder.map((d) => {
        const on = value.days.includes(d);
        return (
          <Tap
            key={d}
            accessibilityLabel={`${weekdayShort[d]}: ${on ? "working" : "off"}`}
            accessibilityState={{ selected: on }}
            onPress={() => onChange({ ...value, days: on ? value.days.filter((x) => x !== d) : [...value.days, d].sort((a, b) => a - b) })}
            s={`items-center rounded-2xl border-2 py-2 ${on ? "border-brand-200 bg-brand-50" : "border-navy-100 bg-white"}`}
            style={{ gap: 6 }}
          >
            <T s={`text-[11px] leading-4 font-bold uppercase ${on ? "text-brand-700" : "text-navy-400"}`}>{weekdayShort[d]}</T>
            <View style={tw`h-14 w-5 justify-end overflow-hidden rounded-full bg-navy-100`}>
              <View style={[tw`w-full rounded-full bg-brand-500`, { height: `${on ? barPct(value.hours) : 0}%` }]} />
            </View>
            <T s={`text-[11px] leading-4 font-semibold ${on ? "text-navy-800" : "text-navy-400"}`}>{on ? `${value.hours}h` : "Off"}</T>
          </Tap>
        );
      })}
    </Grid>
  );
}

/** Hours in a normal working day. */
export function HoursPicker({ value, onChange }: { value: number; onChange: (h: number) => void }) {
  return (
    <Grid cols={6} gap={8}>
      {hourOptions.map((h) => (
        <Choice key={h} on={value === h} label={`${h}h`} onPress={() => onChange(h)} s="items-center rounded-xl border-2 py-2.5" onS="border-brand-500 bg-brand-500" offS="border-navy-100 bg-white" textS="text-sm font-bold" />
      ))}
    </Grid>
  );
}

/** The next 7 real days: working hours with the booked part shaded. */
export function NextSevenDays({ value, booked = {} }: { value: Availability; booked?: Record<string, number> }) {
  const today = todayYmd();
  return (
    <Grid cols={7} gap={6}>
      {Array.from({ length: 7 }, (_, i) => {
        const d = addDays(today, i);
        const h = hoursOn(value, d);
        const b = Math.min(h, booked[d] ?? 0);
        const now = i === 0;
        return (
          <View key={d} style={[tw.style("items-center rounded-2xl py-2", now ? "bg-navy-900" : "bg-navy-50"), { gap: 4 }]}>
            <T numberOfLines={1} s={`text-[10px] leading-4 font-bold uppercase ${now ? "text-brand-300" : "text-navy-400"}`}>
              {now ? "Today" : weekdayShort[weekdayOf(d)]}
            </T>
            <T s={`text-sm font-bold ${now ? "text-white" : ""}`}>{Number(d.slice(8))}</T>
            <View style={tw.style("h-12 w-4 overflow-hidden rounded-full", now ? "bg-white/15" : "bg-white")}>
              <View style={[tw.style("absolute bottom-0 w-full rounded-full", d in value.dates && h > 0 ? "bg-amber-400" : "bg-brand-400"), { height: `${barPct(h)}%` }]} />
              {b > 0 && <View style={[tw`absolute bottom-0 w-full rounded-full bg-sky-600`, { height: `${(b / Math.max(h, 1)) * barPct(h)}%` }]} />}
            </View>
            <T s={`text-[10px] leading-4 font-semibold ${h ? (now ? "text-white" : "") : now ? "text-white/50" : "text-navy-400"}`}>{h ? `${h}h` : "Off"}</T>
          </View>
        );
      })}
    </Grid>
  );
}

const monthName = (y: number, m: number) => new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const pad = (n: number) => String(n).padStart(2, "0");

const Legend = ({ s, label }: { s: string; label: string }) => (
  <Row style={{ gap: 6 }}>
    <View style={tw.style(s)} />
    <T s="text-[11px] leading-4 font-medium text-navy-500">{label}</T>
  </Row>
);

/** Month calendar. Tap a date, then pick: full day, short day (1–6 hrs) or day off. Booked days get a blue dot. */
export function AvailabilityCalendar({ value, onChange, booked = {} }: { value: Availability; onChange: (v: Availability) => void; booked?: Record<string, number> }) {
  const today = todayYmd();
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const m0 = Number(today.slice(5, 7)) - 1 + offset;
  const y = Number(today.slice(0, 4)) + Math.floor(m0 / 12);
  const m = m0 % 12;

  const cells = useMemo(() => {
    const lead = (weekdayOf(`${y}-${pad(m + 1)}-01`) + 6) % 7; // Monday first
    const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return [...Array<string | null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${y}-${pad(m + 1)}-${pad(i + 1)}`)];
  }, [y, m]);

  const setDay = (d: string, h: number) => {
    const dates = { ...value.dates };
    if (h === (value.days.includes(weekdayOf(d)) ? value.hours : 0)) delete dates[d];
    else dates[d] = h;
    onChange({ ...value, dates });
  };

  const shorts = shortDayOptions.filter((h) => h < value.hours);
  const ph = picked ? hoursOn(value, picked) : 0;
  const mode = !picked ? null : ph === 0 ? "off" : ph < value.hours ? "short" : "full";
  const label = picked ? dayLabel(picked, today) : "";

  const arrow = (dir: -1 | 1, disabled: boolean) => (
    <Tap accessibilityLabel={dir < 0 ? "Previous month" : "Next month"} disabled={disabled} onPress={() => setOffset((o) => o + dir)} s="h-9 w-9 items-center justify-center rounded-full" style={{ opacity: disabled ? 0.3 : 1 }}>
      <Ic i={dir < 0 ? ChevronLeft : ChevronRight} size={20} />
    </Tap>
  );

  return (
    <View>
      <Row s="mb-2 justify-between">
        {arrow(-1, offset === 0)}
        <T s="font-semibold">{monthName(y, m)}</T>
        {arrow(1, offset === 5)}
      </Row>
      <Grid cols={7} gap={4}>
        {weekOrder.map((d) => (
          <T key={d} s="text-center text-[11px] leading-4 font-bold uppercase text-navy-400">
            {weekdayShort[d].slice(0, 2)}
          </T>
        ))}
        {cells.map((d, i) => {
          if (!d) return <View key={`b${i}`} />;
          const past = d < today;
          const h = hoursOn(value, d);
          const special = d in value.dates;
          const sel = picked === d;
          const short = special && h > 0 && h < value.hours;
          const box = sel ? "border-navy-900 bg-navy-900" : past ? "border-transparent" : h === 0 ? (special ? "border-rose-100 bg-rose-100" : "border-transparent") : short ? "border-amber-100 bg-amber-100" : "border-navy-100 bg-white";
          const text = sel ? "text-white" : past ? "text-navy-200" : h === 0 ? (special ? "text-rose-600 line-through" : "text-navy-300") : short ? "text-amber-800" : "text-navy-800";
          return (
            <Tap key={d} disabled={past} onPress={() => setPicked(sel ? null : d)} accessibilityLabel={d} s={`aspect-square items-center justify-center rounded-xl ${d === today && !sel ? "border-2 border-brand-500 bg-white" : `border ${box}`}`}>
              <T s={`text-sm font-semibold ${text}`}>{Number(d.slice(8))}</T>
              {!past && short && <T s={`text-[9px] leading-[10px] font-semibold ${sel ? "text-white/80" : "text-amber-700"}`}>{h}h</T>}
              {!!booked[d] && <View style={tw`absolute bottom-1 h-1.5 w-1.5 rounded-full bg-sky-500`} />}
            </Tap>
          );
        })}
      </Grid>

      <View style={[tw`mt-3 flex-row flex-wrap`, { columnGap: 16, rowGap: 4 }]}>
        <Legend s="h-3 w-3 rounded border border-rose-300 bg-rose-100" label="Day off" />
        <Legend s="h-3 w-3 rounded border border-amber-300 bg-amber-100" label="Short day" />
        <Legend s="h-2 w-2 rounded-full bg-sky-500" label="Booked" />
      </View>

      {picked && (
        <View style={tw`mt-4 rounded-2xl bg-navy-50 p-4`}>
          <T s="font-semibold">
            {label === "Today" || label === "Tomorrow" ? `${label} · ` : ""}
            {new Date(`${picked}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}
          </T>
          {!!booked[picked] && (
            <T s="text-xs text-sky-700">
              {booked[picked]} booking{booked[picked] === 1 ? "" : "s"} on this day
            </T>
          )}
          <Grid cols={3} gap={8} s="mt-3">
            {(
              [
                ["full", `Full day · ${value.hours}h`, () => setDay(picked, value.hours), "border-brand-500 bg-brand-500"],
                ["short", "Short day", () => setDay(picked, shorts.includes(ph) ? ph : (shorts[1] ?? shorts[0] ?? 1)), "border-amber-500 bg-amber-500"],
                ["off", "Day off", () => setDay(picked, 0), "border-rose-500 bg-rose-500"],
              ] as const
            ).map(([k, l, act, on]) => (
              <Choice key={k} on={mode === k} label={l} onPress={act} s="items-center rounded-xl border-2 px-1 py-2.5" onS={on} offS="border-navy-100 bg-white" textS="text-center text-xs font-bold" />
            ))}
          </Grid>
          {mode === "short" && shorts.length > 0 && (
            <View style={tw`mt-3`}>
              <T s="mb-1.5 text-xs font-semibold text-navy-500">How many hours that day?</T>
              <View style={[tw`flex-row flex-wrap`, { gap: 8 }]}>
                {shorts.map((h) => (
                  <Choice key={h} on={ph === h} label={`${h}h`} onPress={() => setDay(picked, h)} s="items-center rounded-full border-2 px-4 py-1.5" onS="border-amber-500 bg-amber-500" offS="border-navy-100 bg-white" textS="text-sm font-bold" />
                ))}
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
