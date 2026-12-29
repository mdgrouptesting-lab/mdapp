import { useLocalSearchParams } from "expo-router";
import { BadgeCheck, Camera, CheckCircle2, ClipboardList, LogIn, MapPin, Send, UserPlus } from "@/lib/icons";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { useAuth } from "@/components/AuthProvider";
import { AvailabilityEstimate } from "@/components/AvailabilityEstimate";
import { DateField } from "@/components/DateField";
import { NotFound } from "@/components/NotFound";
import { ImagePicker } from "@/components/Photos";
import { TradeBadge } from "@/components/TradeArt";
import { B, Btn, Choice, errorText, Field, Grid, Ic, Input, Loading, Notice, Row, Screen, Skeleton, Soft, T } from "@/components/ui";
import { api } from "@/lib/api";
import { todayYmd } from "@/lib/availability";
import { authedApi } from "@/lib/firebase";
import { push, returnTo } from "@/lib/nav";
import { uploadPhoto, type Photo } from "@/lib/photos";
import { isValidPoint, timeSlots, tradeBySlug, type PublicWorker } from "@/lib/trades";
import { isValidIndianPhone } from "@/lib/utils";
import { tw } from "@/lib/tw";

type Params = { worker?: string; trade?: string; lat?: string; lng?: string; area?: string };

/** Send a booking request to one worker — photos, problem, suggestions and working time. */
export default function BookWorker() {
  const sp = useLocalSearchParams<Params>();
  const trade = tradeBySlug(sp.trade ?? "");
  const workerId = sp.worker ?? "";
  const area = useMemo(() => {
    const [lat, lng] = [Number(sp.lat || NaN), Number(sp.lng || NaN)];
    return isValidPoint(lat, lng) ? { lat, lng, label: (sp.area || "Selected area").slice(0, 80) } : null;
  }, [sp.lat, sp.lng, sp.area]);

  const { user, profile, loading } = useAuth();
  const [worker, setWorker] = useState<PublicWorker | null>(null);
  const [loadError, setLoadError] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [f, setF] = useState({ problem: "", suggestions: "", preferredDate: "", timeSlot: timeSlots[timeSlots.length - 1], address: "", phone: "" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!workerId) return;
    api<{ worker: PublicWorker }>(`/api/workers?id=${encodeURIComponent(workerId)}`)
      .then((d) => setWorker(d.worker))
      .catch((e) => setLoadError(errorText(e, "Worker not found")));
  }, [workerId]);

  // prefill from the customer's profile once it loads
  useEffect(() => {
    if (profile) setF((s) => ({ ...s, phone: s.phone || profile.phone || "", address: s.address || profile.address || "" }));
  }, [profile]);

  if (!trade || !workerId) return <NotFound />;
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const here = `/home/book?worker=${encodeURIComponent(workerId)}&trade=${trade.slug}${area ? `&lat=${area.lat}&lng=${area.lng}&area=${encodeURIComponent(area.label)}` : ""}`;
  const next = encodeURIComponent(here);

  async function submit() {
    setError("");
    if (!user) return setError("Please sign in first.");
    if (!f.problem.trim()) return setError("Please describe the problem.");
    if (!f.address.trim()) return setError("Please enter the work address.");
    if (!isValidIndianPhone(f.phone)) return setError("Please enter a valid 10-digit mobile number.");
    try {
      const urls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        setBusy(`Uploading photo ${i + 1} of ${photos.length}…`);
        urls.push(await uploadPhoto(photos[i], `requests/${user.uid}`));
      }
      setBusy("Sending request…");
      await authedApi("/api/bookings", { method: "POST", body: { ...f, workerId, trade: trade!.slug, area, photos: urls } });
      setDone(true);
    } catch (e) {
      setError(errorText(e, "Could not send your request"));
    }
    setBusy("");
  }

  if (done)
    return (
      <Screen key="done" s="px-4 pt-4">
        <Soft s="items-center">
          <View style={tw`h-16 w-16 items-center justify-center rounded-full bg-emerald-100`}>
            <Ic i={CheckCircle2} size={36} c="emerald-600" />
          </View>
          <T s="mt-4 text-center text-xl font-bold">Request sent to {worker?.name ?? "the worker"}!</T>
          <T s="mt-2 text-center text-navy-500">
            You'll see their reply in <B>My bookings</B>. Once they accept, their phone number appears there.
          </T>
          <AvailabilityEstimate trade={trade} area={area} workerId={workerId} />
          <View style={[tw`mt-6 w-full`, { gap: 8 }]}>
            <Btn icon={ClipboardList} label="My bookings" onPress={() => returnTo("/dashboard/client")} />
            <Btn v="outline" label="Back to home solutions" onPress={() => returnTo("/home")} />
          </View>
        </Soft>
      </Screen>
    );

  return (
    <Screen contentContainerStyle={[tw`px-4 pb-8 pt-4`, { gap: 16 }]}>
      <Soft s="flex-row items-center" style={{ gap: 16 }}>
        <TradeBadge trade={trade} size={56} />
        <View style={{ flex: 1 }}>
          <T s="text-xs font-semibold uppercase tracking-wider text-navy-400">Booking request · {trade.title}</T>
          {worker ? (
            <>
              <Row style={{ gap: 6 }}>
                <T numberOfLines={1} s="text-lg font-semibold" style={{ flexShrink: 1 }}>
                  {worker.name}
                </T>
                {worker.verified && <Ic i={BadgeCheck} size={20} c="emerald-500" />}
              </Row>
              <T s="text-xs text-navy-500">{[worker.experience, worker.visitCharge ? `₹${worker.visitCharge}` : "Charge on inspection"].filter(Boolean).join("   ")}</T>
            </>
          ) : loadError ? (
            <T s="text-sm font-semibold text-rose-600">{loadError}</T>
          ) : (
            <Skeleton s="mt-1 h-5 w-40 rounded bg-navy-100" />
          )}
        </View>
      </Soft>

      {loading ? (
        <Loading />
      ) : !user ? (
        <Soft>
          <T s="text-center text-lg font-semibold">Sign in to send your request</T>
          <T s="mt-1 text-center text-sm text-navy-500">So {worker?.name ?? "the worker"} can reply and you can follow it in My bookings.</T>
          <View style={[tw`mt-5`, { gap: 8 }]}>
            <Btn icon={LogIn} label="Sign in" onPress={() => push(`/login?next=${next}`)} />
            <Btn v="outline" icon={UserPlus} label="Create an account" onPress={() => push(`/register/client?next=${next}`)} />
          </View>
        </Soft>
      ) : (
        <>
          <Soft>
            <Row style={{ gap: 8 }}>
              <Ic i={Camera} size={20} c="brand-500" />
              <T s="font-semibold">Photos of the problem</T>
            </Row>
            <T s="mb-3 mt-2 text-sm text-navy-500">Take a photo of the damaged area so the worker knows what to bring.</T>
            <ImagePicker files={photos} onChange={setPhotos} max={4} label="Add photo" />
          </Soft>

          <Soft style={{ gap: 16 }}>
            <Field label="Describe the problem *">
              <Input multiline minHeight={110} value={f.problem} onChangeText={set("problem")} placeholder="What is broken or needed? Since when? Which room / floor?" />
            </Field>
            <Field label="Your suggestions / notes">
              <Input multiline minHeight={80} value={f.suggestions} onChangeText={set("suggestions")} placeholder="Materials you already have, brand you prefer, budget, parking, pets…" />
            </Field>
          </Soft>

          <Soft style={{ gap: 16 }}>
            <Field label="Preferred date">
              <DateField value={f.preferredDate} min={todayYmd()} onChange={set("preferredDate")} />
            </Field>
            <Field label="Working time">
              <Grid cols={2} gap={8}>
                {timeSlots.map((t) => (
                  <Choice key={t} on={f.timeSlot === t} label={t} onPress={() => set("timeSlot")(t)} s="rounded-2xl border-2 px-3 py-2.5" onS="border-brand-500 bg-brand-50" offS="border-navy-100 bg-white" onText="text-brand-800" />
                ))}
              </Grid>
            </Field>
          </Soft>

          <Soft style={{ gap: 16 }}>
            {area && (
              <Row s="rounded-2xl bg-navy-50 px-4 py-3" style={{ gap: 8 }}>
                <Ic i={MapPin} c="brand-500" />
                <T s="flex-1 text-sm font-medium text-navy-700">Area: {area.label}</T>
              </Row>
            )}
            <Field label="Work address *">
              <Input multiline minHeight={70} value={f.address} onChangeText={set("address")} placeholder="House no., street, landmark, town" autoComplete="street-address" />
            </Field>
            <Field label="Your mobile number *">
              <Input keyboardType="phone-pad" value={f.phone} onChangeText={set("phone")} placeholder="10-digit mobile" autoComplete="tel" />
            </Field>
          </Soft>

          {!!error && <Notice type="error">{error}</Notice>}
          <Btn size="lg" icon={Send} label={busy || "Send booking request"} busy={!!busy} disabled={!worker} onPress={submit} />
          <T s="text-center text-xs text-navy-500">
            {worker?.visitCharge ? `You pay ₹${worker.visitCharge} in the app after the work is done.` : "The worker sets the price after seeing the work. You pay in the app when it is done."} The worker sees your name, area, phone and these details.
          </T>
        </>
      )}
    </Screen>
  );
}
