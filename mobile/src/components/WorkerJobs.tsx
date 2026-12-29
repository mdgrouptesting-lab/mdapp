import { ArrowRight, CalendarClock, CalendarX2, Check, ChevronDown, Clock, Hand, Inbox, IndianRupee, Lightbulb, MapPin, MessageCircle, Navigation, Phone, RefreshCw, X, type LucideIcon } from "@/lib/icons";
import { useCallback, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { addDays, dayLabel, todayYmd } from "@/lib/availability";
import { authedApi } from "@/lib/firebase";
import { push } from "@/lib/nav";
import { timeSlots, tradeBySlug, workerPayText, type Booking, type OpenRequest } from "@/lib/trades";
import { shadow, tw } from "@/lib/tw";
import { usePolling } from "@/lib/usePolling";
import { formatDate } from "@/lib/utils";
import { DateField } from "./DateField";
import { PhotoGrid } from "./Photos";
import { TradeBadge } from "./TradeArt";
import { B, Badge, Btn, Choice, confirm, errorText, Grid, Ic, Input, Loading, Notice, openUrl, Row, Sp, T, Tap } from "./ui";

/* ------------------------------------------------------------------ data */

export type WorkerJobsData = { locked: boolean; bookings: Booking[]; open: OpenRequest[] };
type Action = "accept" | "decline" | "complete" | "postpone" | "amount";

/** The worker's own requests + open requests in their area & trades. */
export function useWorkerJobs() {
  const [data, setData] = useState<WorkerJobsData | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const [b, o] = await Promise.all([authedApi("/api/bookings?as=worker"), authedApi("/api/worker/open-jobs").catch(() => ({ items: [] }))]);
      setData({ locked: Boolean(b.locked), bookings: b.items ?? [], open: o.items ?? [] });
      setError("");
    } catch (e) {
      setError(errorText(e, "Could not load your requests"));
      setData((d) => d ?? { locked: false, bookings: [], open: [] });
    }
  }, []);
  usePolling(load);

  const act = useCallback(
    async (b: Booking, action: Action, extra: Record<string, unknown> = {}) => {
      if (action === "decline" && !(await confirm(`Decline ${b.customerName}'s request?`))) return false;
      try {
        await authedApi("/api/bookings", { method: "PATCH", body: { id: b.id, action, ...extra } });
        await load();
        return true;
      } catch (e) {
        setError(errorText(e, "Could not update"));
        return false;
      }
    },
    [load],
  );

  const take = useCallback(
    async (o: OpenRequest) => {
      try {
        await authedApi("/api/worker/open-jobs", { method: "POST", body: { id: o.id } });
        await load();
      } catch (e) {
        await load();
        setError(errorText(e, "Could not take this job"));
      }
    },
    [load],
  );

  return { data, error, load, act, take };
}
export type WorkerJobs = ReturnType<typeof useWorkerJobs>;

const isNew = (b: Booking) => b.status === "pending";
const isUpcoming = (b: Booking) => b.status === "accepted";
const isHistory = (b: Booking) => ["completed", "declined", "cancelled"].includes(b.status);
const areaOf = (b: Booking) => b.area?.label || "Other area";
const visit = (b: Booking, today: string) => [b.preferredDate ? dayLabel(b.preferredDate, today) : "", b.timeSlot].filter(Boolean).join(" · ");
const callable = (phone?: string) => (phone || "").replace(/[^\d+]/g, "");
const lower = (s?: string) => String(s || "").toLowerCase();

/* -------------------------------------------------------------- segments */

/** One card per skill: new requests, how many different areas they come from, upcoming jobs. */
export function SegmentStats({ data, skills }: { data: WorkerJobsData; skills: string[] }) {
  const rows = skills.flatMap((slug) => {
    const t = tradeBySlug(slug);
    if (!t) return [];
    const places = [...data.bookings.filter((b) => b.trade === slug && isNew(b)).map(areaOf), ...data.open.filter((o) => o.trade === slug).map((o) => o.areaLabel || "Other area")];
    const byArea = new Map<string, number>();
    places.forEach((p) => byArea.set(p, (byArea.get(p) ?? 0) + 1));
    return [{ t, count: places.length, top: [...byArea.entries()].sort((a, b) => b[1] - a[1]), upcoming: data.bookings.filter((b) => b.trade === slug && isUpcoming(b)).length }];
  });

  if (!rows.length) return <Notice type="warning">Add your skills and work area (My work profile below) so you get requests from customers near you.</Notice>;

  return (
    <View style={{ gap: 12 }}>
      {rows.map(({ t, count, top, upcoming }) => (
        <Tap key={t.slug} onPress={() => push(`/dashboard/worker/requests?trade=${t.slug}`)} s="rounded-3xl border border-navy-100 bg-white p-4" style={{ boxShadow: shadow.sm }}>
          <Row style={{ gap: 12 }}>
            <TradeBadge trade={t} size={44} />
            <T numberOfLines={1} s="flex-1 font-semibold">
              {t.title}
            </T>
            <Ic i={ArrowRight} c="navy-300" />
          </Row>
          <Row s="mt-3 items-end" style={{ gap: 8 }}>
            <T s="text-4xl leading-[40px] font-extrabold">{count}</T>
            <T s="flex-1 pb-0.5 text-sm text-navy-500">
              new {count === 1 ? "request" : "requests"}
              {count > 0 && (
                <>
                  {" "}
                  from <B s="text-navy-800">{top.length}</B> {top.length === 1 ? "area" : "areas"}
                </>
              )}
            </T>
          </Row>
          {top.length > 0 && (
            <View style={[tw`mt-3 flex-row flex-wrap`, { gap: 6 }]}>
              {top.slice(0, 3).map(([place, n]) => (
                <Row key={place} s="rounded-full bg-navy-50 px-2.5 py-1" style={{ gap: 4 }}>
                  <Ic i={MapPin} size={12} c="brand-500" />
                  <T s="text-[11px] leading-4 font-semibold text-navy-700">
                    {place}
                    {n > 1 && <Sp s="text-navy-400"> ×{n}</Sp>}
                  </T>
                </Row>
              ))}
              {top.length > 3 && <T s="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] leading-4 font-semibold text-navy-500">+{top.length - 3} more</T>}
            </View>
          )}
          <T s="mt-3 text-xs font-medium text-navy-500">
            {upcoming} upcoming {upcoming === 1 ? "job" : "jobs"}
          </T>
        </Tap>
      ))}
    </View>
  );
}

/** New / Upcoming / Done totals across all skills. */
export function JobTotals({ data }: { data: WorkerJobsData }) {
  const cells = [
    { label: "New requests", value: data.bookings.filter(isNew).length + data.open.length, href: "/dashboard/worker/requests", tone: "bg-brand-500" },
    { label: "Upcoming", value: data.bookings.filter(isUpcoming).length, href: "/dashboard/worker/requests?tab=upcoming", tone: "bg-sky-600" },
    { label: "Completed", value: data.bookings.filter((b) => b.status === "completed").length, href: "/dashboard/worker/requests?tab=history", tone: "bg-emerald-600" },
  ];
  return (
    <Grid cols={3} gap={10}>
      {cells.map((c) => (
        <Tap key={c.label} onPress={() => push(c.href)} ripple="rgba(255,255,255,.25)" s={`rounded-3xl px-3 py-4 ${c.tone}`}>
          <T s="text-3xl leading-[32px] font-extrabold text-white">{c.value}</T>
          <T s="mt-1.5 text-xs font-semibold text-white/90">{c.label}</T>
        </Tap>
      ))}
    </Grid>
  );
}

/* -------------------------------------------------------------- timeline */

/** Accepted jobs in date order, grouped Today / Tomorrow / date / date not fixed. */
export function UpcomingTimeline({ bookings, limit = 100 }: { bookings: Booking[]; limit?: number }) {
  const today = todayYmd();
  const list = bookings
    .filter(isUpcoming)
    .sort((a, b) => (a.preferredDate || "9999").localeCompare(b.preferredDate || "9999") || (a.createdAt ?? 0) - (b.createdAt ?? 0))
    .slice(0, limit);
  if (!list.length) return <T s="py-6 text-center text-sm text-navy-500">No upcoming jobs. Accept a request and it shows here.</T>;

  const groups: { label: string; overdue: boolean; items: Booking[] }[] = [];
  for (const b of list) {
    const overdue = Boolean(b.preferredDate && b.preferredDate < today);
    const label = !b.preferredDate ? "Date not fixed" : overdue ? "Past date — finish or postpone" : dayLabel(b.preferredDate, today);
    const g = groups.find((x) => x.label === label);
    if (g) g.items.push(b);
    else groups.push({ label, overdue, items: [b] });
  }

  return (
    <View style={{ gap: 20 }}>
      {groups.map((g) => (
        <View key={g.label}>
          <T s={`mb-2 text-xs font-bold uppercase tracking-wider ${g.overdue ? "text-rose-600" : "text-navy-400"}`}>{g.label}</T>
          <View style={[tw`ml-1.5 border-l-2 border-navy-100 pl-5`, { gap: 12 }]}>
            {g.items.map((b) => {
              const t = tradeBySlug(b.trade);
              const phone = callable(b.customerPhone);
              return (
                <View key={b.id}>
                  <View style={[tw.style("absolute h-3 w-3 rounded-full", g.overdue ? "bg-rose-500" : "bg-sky-500"), { left: -27, top: 12, boxShadow: "0 0 0 4px #fff" }]} />
                  <Row s="rounded-2xl border border-navy-100 bg-white p-3" style={{ gap: 12 }}>
                    {t && <TradeBadge trade={t} size={40} />}
                    <View style={{ flex: 1 }}>
                      <T numberOfLines={1} s="text-sm font-semibold">
                        {b.customerName} · {b.tradeTitle}
                      </T>
                      <View style={[tw`flex-row flex-wrap items-center`, { columnGap: 8 }]}>
                        {!!b.timeSlot && <Meta icon={Clock}>{b.timeSlot}</Meta>}
                        <Meta icon={MapPin}>{areaOf(b)}</Meta>
                      </View>
                    </View>
                    {!!phone && (
                      <Tap onPress={() => openUrl(`tel:${phone}`)} accessibilityLabel={`Call ${b.customerName}`} s="h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                        <Ic i={Phone} c="emerald-700" />
                      </Tap>
                    )}
                  </Row>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

/* ----------------------------------------------------------------- cards */

const Meta = ({ icon, children }: { icon: LucideIcon; children: React.ReactNode }) => (
  <Row style={{ gap: 4 }}>
    <Ic i={icon} size={12} c="navy-500" />
    <T s="text-xs text-navy-500">{children}</T>
  </Row>
);

const Detail = ({ icon, children }: { icon: LucideIcon; children: React.ReactNode }) => (
  <View style={[tw`flex-row items-start`, { gap: 8 }]}>
    <Ic i={icon} c="brand-500" style={{ marginTop: 2 }} />
    <T s="flex-1 text-sm text-navy-700">{children}</T>
  </View>
);

const Chevron = ({ open }: { open: boolean }) => <Ic i={ChevronDown} size={20} c="navy-400" style={{ marginTop: 4, transform: [{ rotate: open ? "180deg" : "0deg" }] }} />;

/** Pick a new day (and time) for the visit. */
function PostponePanel({ b, onSave, onCancel }: { b: Booking; onSave: (extra: Record<string, unknown>) => Promise<void>; onCancel: () => void }) {
  const today = todayYmd();
  const quick = [1, 2, 3, 7].map((n) => addDays(today, n));
  const [date, setDate] = useState(b.preferredDate && b.preferredDate > today ? b.preferredDate : quick[0]);
  const [slot, setSlot] = useState(b.timeSlot && timeSlots.includes(b.timeSlot) ? b.timeSlot : timeSlots[timeSlots.length - 1]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <View style={[tw`rounded-2xl bg-amber-50 p-4`, { gap: 12 }]}>
      <T s="font-semibold text-amber-900">Move this visit to</T>
      <View style={[tw`flex-row flex-wrap items-center`, { gap: 8 }]}>
        {quick.map((d) => (
          <Choice key={d} on={date === d} label={dayLabel(d, today)} onPress={() => setDate(d)} s="rounded-full border-2 px-3 py-1.5" onS="border-amber-500 bg-amber-500" offS="border-amber-200 bg-white" />
        ))}
        <DateField compact value={date} min={today} onChange={setDate} />
      </View>
      <Grid cols={2} gap={8}>
        {timeSlots.map((t) => (
          <Choice key={t} on={slot === t} label={t} onPress={() => setSlot(t)} s="rounded-xl border-2 px-2 py-2" onS="border-amber-500 bg-white" offS="border-transparent bg-white/70" textS="text-xs font-semibold" onText="text-amber-900" offText="text-navy-600" />
        ))}
      </Grid>
      <Input value={note} onChangeText={setNote} placeholder="Message for the customer (optional)" maxLength={300} />
      <Row style={{ gap: 8 }}>
        <Btn
          size="sm"
          s="flex-1"
          label="Save new date"
          icon={CalendarClock}
          busy={busy}
          onPress={async () => {
            setBusy(true);
            await onSave({ date, timeSlot: slot, ...(note.trim() ? { note: note.trim() } : {}) });
            setBusy(false);
          }}
        />
        <Btn v="outline" size="sm" label="Cancel" onPress={onCancel} />
      </Row>
    </View>
  );
}

/** For workers without a fixed charge: what the customer has to pay in the app. */
function AmountPanel({ b, onSave, onCancel }: { b: Booking; onSave: (amount: number) => Promise<void>; onCancel: () => void }) {
  const [value, setValue] = useState(b.amount ? String(b.amount) : "");
  const [busy, setBusy] = useState(false);
  return (
    <View style={[tw`rounded-2xl bg-emerald-50 p-4`, { gap: 12 }]}>
      <T s="font-semibold text-emerald-900">How much does {b.customerName.split(/\s+/)[0]} have to pay?</T>
      <View style={tw`justify-center`}>
        <Input keyboardType="number-pad" value={value} onChangeText={(v) => setValue(v.replace(/\D/g, "").slice(0, 6))} placeholder="e.g. 300" accessibilityLabel="Amount in rupees" style={{ paddingLeft: 36 }} />
        <Ic i={IndianRupee} c="navy-400" style={{ position: "absolute", left: 14 }} />
      </View>
      <Row style={{ gap: 8 }}>
        <Btn
          size="sm"
          s="flex-1"
          label={isUpcoming(b) ? "Work done" : "Save amount"}
          icon={Check}
          busy={busy}
          disabled={!Number(value)}
          onPress={async () => {
            setBusy(true);
            await onSave(Number(value));
            setBusy(false);
          }}
        />
        <Btn v="outline" size="sm" label="Cancel" onPress={onCancel} />
      </Row>
    </View>
  );
}

function BookingCard({ b, jobs, locked, defaultOpen }: { b: Booking; jobs: WorkerJobs; locked: boolean; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [busy, setBusy] = useState("");
  const [moving, setMoving] = useState(false);
  const [pricing, setPricing] = useState(false);
  const pay = workerPayText(b);
  const t = tradeBySlug(b.trade);
  const when = visit(b, todayYmd());
  const phone = callable(b.customerPhone);
  const run = async (action: Action, extra?: Record<string, unknown>) => {
    setBusy(action);
    const ok = await jobs.act(b, action, extra);
    setBusy("");
    if (ok) {
      setMoving(false);
      setPricing(false);
    }
  };

  return (
    <View style={tw.style("overflow-hidden rounded-2xl border", isNew(b) ? "border-brand-300 bg-brand-50/40" : "border-navy-100 bg-white")}>
      <Tap disabled={locked} accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} s="flex-row items-start p-4" style={{ gap: 12 }}>
        {t && <TradeBadge trade={t} size={44} />}
        <View style={{ flex: 1 }}>
          <T s="text-base leading-snug font-semibold">
            {b.area?.label ? (
              <>
                From <Sp s="text-brand-700">{b.area.label}</Sp>, {b.customerName} wants a {lower(b.tradeTitle)}
              </>
            ) : (
              `${b.customerName} wants a ${lower(b.tradeTitle)}`
            )}
          </T>
          <View style={[tw`mt-1 flex-row flex-wrap items-center`, { gap: 8 }]}>
            <Badge value={b.status} />
            {b.status === "completed" && !!b.amount && (
              <T s={`rounded-full px-2 py-0.5 text-xs font-semibold ${b.paid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                ₹{b.amount} {b.paid ? "paid" : "not paid yet"}
              </T>
            )}
            {b.postponed && <T s="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Moved</T>}
            <T s={`text-xs ${when ? "font-medium text-navy-600" : "text-navy-400"}`}>{when || (b.createdAt ? formatDate(new Date(b.createdAt), true) : "")}</T>
          </View>
        </View>
        {!locked && <Chevron open={open} />}
      </Tap>
      {open && !locked && (
        <View style={[tw`border-t border-navy-100 bg-white p-4`, { gap: 12 }]}>
          <PhotoGrid urls={b.photos} />
          {!!b.problem && <T s="text-navy-800">{b.problem}</T>}
          {!!b.suggestions && <Detail icon={Lightbulb}>{b.suggestions}</Detail>}
          {!!when && <Detail icon={CalendarClock}>{when}</Detail>}
          {!!b.address && (
            <Detail icon={MapPin}>
              {b.address}
              {b.area && (
                <Sp s="font-semibold text-brand-700" onPress={() => openUrl(`https://maps.google.com/?q=${b.area!.lat},${b.area!.lng}`)}>
                  {"  "}Open map
                </Sp>
              )}
            </Detail>
          )}
          {!!pay && <Detail icon={IndianRupee}>{pay}</Detail>}
          {!!b.workerNote && <T s="rounded-xl bg-navy-50 px-3 py-2 text-sm text-navy-600">Your note: “{b.workerNote}”</T>}
          {moving ? (
            <PostponePanel b={b} onSave={(extra) => run("postpone", extra)} onCancel={() => setMoving(false)} />
          ) : pricing ? (
            <AmountPanel b={b} onSave={(amount) => run(isUpcoming(b) ? "complete" : "amount", { amount })} onCancel={() => setPricing(false)} />
          ) : (
            <View style={[tw`flex-row flex-wrap pt-1`, { gap: 8 }]}>
              {!!phone && <Btn v="dark" size="sm" icon={Phone} label={`Call ${b.customerName.split(/\s+/)[0]}`} onPress={() => openUrl(`tel:${phone}`)} />}
              {!!phone && <Btn v="outline" size="sm" icon={MessageCircle} label="WhatsApp" onPress={() => openUrl(`https://wa.me/${phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`)} />}
              {isNew(b) && <Btn size="sm" icon={Check} label="Accept" busy={busy === "accept"} disabled={!!busy} onPress={() => run("accept")} />}
              {isUpcoming(b) && <Btn size="sm" icon={Check} label="Work done" busy={busy === "complete"} disabled={!!busy} onPress={() => (b.amount || !b.customerId ? void run("complete") : setPricing(true))} />}
              {b.status === "completed" && !b.paid && !b.amountFixed && !!b.customerId && <Btn v={b.amount ? "outline" : "primary"} size="sm" icon={IndianRupee} label={b.amount ? "Change amount" : "Enter amount"} onPress={() => setPricing(true)} />}
              {(isNew(b) || isUpcoming(b)) && (
                <>
                  <Btn v="outline" size="sm" icon={CalendarClock} label="Postpone" disabled={!!busy} onPress={() => setMoving(true)} />
                  <Btn v="outline" size="sm" icon={X} label={isNew(b) ? "Decline" : "Can't do it"} textS="text-rose-600" disabled={!!busy} onPress={() => run("decline")} />
                </>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function OpenCard({ o, jobs, locked }: { o: OpenRequest; jobs: WorkerJobs; locked: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const t = tradeBySlug(o.trade);
  return (
    <View style={tw`overflow-hidden rounded-2xl border border-dashed border-brand-300 bg-white`}>
      <Tap disabled={locked} accessibilityState={{ expanded: open }} onPress={() => setOpen((v) => !v)} s="flex-row items-start p-4" style={{ gap: 12 }}>
        {t && <TradeBadge trade={t} size={44} />}
        <View style={{ flex: 1 }}>
          <T s="text-base leading-snug font-semibold">
            From <Sp s="text-brand-700">{o.areaLabel}</Sp>
            {o.customerName ? `, ${o.customerName}` : ", a customer"} needs a {lower(o.tradeTitle)}
          </T>
          <View style={[tw`mt-1 flex-row flex-wrap items-center`, { gap: 8 }]}>
            <T s="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800">Open job</T>
            {o.distanceKm !== null && <Meta icon={Navigation}>{o.distanceKm < 1 ? "under 1 km" : `${o.distanceKm} km`}</Meta>}
            {!!o.when && <T s="text-xs text-navy-500">{o.when}</T>}
          </View>
        </View>
        {!locked && <Chevron open={open} />}
      </Tap>
      {open && !locked && (
        <View style={[tw`border-t border-navy-100 p-4`, { gap: 12 }]}>
          <PhotoGrid urls={o.photos} />
          {!!o.problem && <T s="text-navy-800">{o.problem}</T>}
          <T s="text-xs text-navy-500">Take this job to see the customer's phone number and address. First worker to take it gets it.</T>
          <Btn
            size="sm"
            s="self-start"
            icon={Hand}
            label="Take this job"
            busy={busy}
            onPress={async () => {
              setBusy(true);
              await jobs.take(o);
              setBusy(false);
            }}
          />
        </View>
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ list */

const tabs = [
  { key: "new", label: "New" },
  { key: "upcoming", label: "Upcoming" },
  { key: "history", label: "History" },
] as const;
export type JobTab = (typeof tabs)[number]["key"];
const inTab = { new: isNew, upcoming: isUpcoming, history: isHistory };

/** Requests board: New / Upcoming / History, filter by skill. */
export function JobBoard({ jobs, skills, initialTab = "new", initialTrade = "", limit = Infinity, showTabs = true }: { jobs: WorkerJobs; skills: string[]; initialTab?: JobTab; initialTrade?: string; limit?: number; showTabs?: boolean }) {
  const [tab, setTab] = useState<JobTab>(initialTab);
  const [trade, setTrade] = useState(initialTrade);
  const { data, error, load } = jobs;

  const listFor = useCallback(
    (k: JobTab) => {
      const mine = (x: { trade: string }) => !trade || x.trade === trade;
      const bookings = (data?.bookings ?? []).filter(inTab[k]).filter(mine);
      if (k === "upcoming") bookings.sort((a, b) => (a.preferredDate || "9999").localeCompare(b.preferredDate || "9999"));
      return { bookings, open: k === "new" ? (data?.open ?? []).filter(mine) : [] };
    },
    [data, trade],
  );
  const items = useMemo(() => listFor(tab), [listFor, tab]);
  const total = items.bookings.length + items.open.length;
  const shownBookings = items.bookings.slice(0, limit);
  const shownOpen = items.open.slice(0, Math.max(0, limit - shownBookings.length));

  return (
    <View>
      {showTabs && (
        <Row style={{ gap: 8 }}>
          <View style={[tw`flex-1 flex-row rounded-full bg-navy-100/70 p-1`, { gap: 4 }]}>
            {tabs.map((t) => {
              const on = tab === t.key;
              const l = listFor(t.key);
              const n = l.bookings.length + l.open.length;
              return (
                <Tap key={t.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTab(t.key)} s={`flex-1 items-center rounded-full py-2 ${on ? "bg-white" : ""}`}>
                  <T numberOfLines={1} s={`text-sm font-semibold ${on ? "text-navy-900" : "text-navy-500"}`}>
                    {t.label}
                    {n > 0 && <Sp s={`text-xs ${on ? "text-brand-600" : "text-navy-400"}`}> {n}</Sp>}
                  </T>
                </Tap>
              );
            })}
          </View>
          <Tap onPress={load} accessibilityLabel="Refresh" s="h-10 w-10 items-center justify-center rounded-full">
            <Ic i={RefreshCw} c="navy-400" />
          </Tap>
        </Row>
      )}
      {showTabs && skills.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`-mx-4 mt-3`} contentContainerStyle={[tw`px-4 pb-1`, { gap: 8 }]}>
          <Choice on={!trade} label="All skills" onPress={() => setTrade("")} s="rounded-full border px-3.5 py-1.5" onS="border-navy-900 bg-navy-900" offS="border-navy-200 bg-white" />
          {skills.map((s) => {
            const t = tradeBySlug(s);
            if (!t) return null;
            const on = trade === s;
            return (
              <Tap key={s} accessibilityState={{ selected: on }} onPress={() => setTrade(s)} s={`flex-row items-center rounded-full border py-1 pl-1 pr-3 ${on ? "border-navy-900 bg-navy-900" : "border-navy-200 bg-white"}`} style={{ gap: 8 }}>
                <TradeBadge trade={t} size={24} />
                <T s={`text-sm font-semibold ${on ? "text-white" : "text-navy-700"}`}>{t.title}</T>
              </Tap>
            );
          })}
        </ScrollView>
      )}

      {!!error && (
        <Notice type="error" s="mt-4">
          {error}
        </Notice>
      )}
      {data === null ? (
        <Loading />
      ) : total === 0 ? (
        <View style={tw`mt-4 items-center rounded-3xl border-2 border-dashed border-navy-200 px-6 py-8`}>
          <Ic i={tab === "new" ? Inbox : CalendarX2} size={36} c="navy-300" />
          <T s="mt-2 text-center text-sm text-navy-500">{tab === "new" ? "No new requests right now. New jobs in your area show up here." : tab === "upcoming" ? "No upcoming jobs." : "Nothing here yet."}</T>
        </View>
      ) : (
        <>
          {data.locked && <Notice s="mt-4">Pay ₹50 to see customer details and reply.</Notice>}
          <View style={[tw`mt-4`, { gap: 12 }]}>
            {shownBookings.map((b) => (
              <BookingCard key={b.id} b={b} jobs={jobs} locked={data.locked} defaultOpen={limit === Infinity && isNew(b)} />
            ))}
            {shownOpen.map((o) => (
              <OpenCard key={o.id} o={o} jobs={jobs} locked={data.locked} />
            ))}
          </View>
          {total > limit && (
            <Tap onPress={() => push("/dashboard/worker/requests")} s="mt-3 flex-row items-center justify-center rounded-lg py-1" style={{ gap: 4 }}>
              <T s="text-sm font-semibold text-brand-700">See all {total}</T>
              <Ic i={ArrowRight} c="brand-700" />
            </Tap>
          )}
        </>
      )}
    </View>
  );
}
