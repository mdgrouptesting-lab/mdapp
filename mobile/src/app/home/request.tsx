import { useLocalSearchParams } from "expo-router";
import { Camera, CheckCircle2, ChevronDown, MapPin, Phone, Send } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useAuth } from "@/components/AuthProvider";
import { AvailabilityEstimate } from "@/components/AvailabilityEstimate";
import { useSiteContent, useSiteInfo } from "@/components/ContentProvider";
import { MapPicker } from "@/components/MapPicker";
import { NotFound } from "@/components/NotFound";
import { ImagePicker } from "@/components/Photos";
import { TradeHeader } from "@/components/TradeHeader";
import { B, Btn, errorText, Field, Ic, Input, Notice, openUrl, Row, Screen, Soft, T, Tap } from "@/components/ui";
import { PillPicker } from "@/components/WorkerFields";
import { api } from "@/lib/api";
import { findSubsection } from "@/lib/content/helpers";
import { auth } from "@/lib/firebase";
import { returnTo } from "@/lib/nav";
import { uploadRequestPhoto, type Photo } from "@/lib/photos";
import { loadHomeArea } from "@/lib/storage";
import { companyTrade, tradeBySlug, type GeoPoint } from "@/lib/trades";
import { tw } from "@/lib/tw";
import { isValidIndianPhone } from "@/lib/utils";

const whenOptions = ["As soon as possible", "Today", "Tomorrow", "This week"];

/** Ask MD Group to find a worker for one trade — no login needed. */
export default function HomeRequest() {
  const { trade: slug, service = "" } = useLocalSearchParams<{ trade?: string; service?: string }>();
  const { services } = useSiteContent();
  const found = service ? findSubsection(services, service) : undefined;
  const trade = found ? companyTrade(found.category, found.subsection) : tradeBySlug(slug ?? "");
  const eyebrow = found ? "MD Group service" : "Home service request";
  const { profile } = useAuth();
  const info = useSiteInfo();
  const [f, setF] = useState({ name: "", phone: "", address: "", problem: "", when: whenOptions[0] });
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [doneId, setDoneId] = useState("");

  // start from the area chosen on Home solutions, so workers there see this request
  useEffect(() => void loadHomeArea().then((a) => a && setLocation((l) => l ?? a)), []);
  useEffect(() => {
    if (profile) setF((s) => ({ ...s, name: s.name || profile.name || "", phone: s.phone || profile.phone || "", address: s.address || profile.address || "" }));
  }, [profile]);

  if (!trade) return <NotFound />;
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function submit() {
    setError("");
    if (!f.problem.trim()) return setError("Please tell us what the problem is.");
    if (!f.name.trim()) return setError("Please enter your name.");
    if (!isValidIndianPhone(f.phone)) return setError("Please enter a valid 10-digit mobile number.");
    if (!f.address.trim()) return setError("Please enter your address.");
    try {
      const urls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        setBusy(`Uploading photo ${i + 1} of ${photos.length}…`);
        urls.push(await uploadRequestPhoto(photos[i]));
      }
      setBusy("Sending request…");
      const data = await api<{ id?: string }>("/api/home-requests", { method: "POST", token: await auth.currentUser?.getIdToken(), body: { ...f, ...(found ? { service } : { trade: trade!.slug }), location, photos: urls } });
      setDoneId(String(data.id || "sent"));
    } catch (e) {
      setError(errorText(e, "Something went wrong"));
    }
    setBusy("");
  }

  if (doneId)
    return (
      <Screen key="done">
        <TradeHeader trade={trade} eyebrow={eyebrow} />
        <Soft s="mx-4 mt-6 items-center p-6">
          <View style={tw`h-16 w-16 items-center justify-center rounded-full bg-emerald-100`}>
            <Ic i={CheckCircle2} size={36} c="emerald-600" />
          </View>
          <T s="mt-4 text-xl font-bold">Request sent!</T>
          <T s="mt-2 text-center text-navy-500">
            MD Group will call you on <B>{f.phone}</B> shortly to confirm the visit.
          </T>
          <T s="mt-3 font-mono text-xs text-navy-400">Request no. {doneId.slice(0, 8).toUpperCase()}</T>
          {!found && <AvailabilityEstimate trade={trade} area={location} />}
          <View style={[tw`mt-6 w-full`, { gap: 8 }]}>
            <Btn label="Back to home solutions" onPress={() => returnTo("/home")} />
            {!!info.phoneHref && <Btn v="outline" icon={Phone} label="Call MD Group" onPress={() => openUrl(info.phoneHref)} />}
          </View>
        </Soft>
      </Screen>
    );

  return (
    <Screen>
      <TradeHeader trade={trade} eyebrow={eyebrow} />
      <View style={[tw`mx-4 mt-5`, { gap: 16 }]}>
        <Soft style={{ gap: 16 }}>
          <Field label={found ? "What do you need? *" : "What is the problem? *"}>
            <Input multiline minHeight={110} value={f.problem} onChangeText={set("problem")} placeholder={found ? "Tell us about your plot, building or project…" : `Tell us what you need the ${trade.title.toLowerCase()} for…`} />
          </Field>
          <Field label="When do you need it?">
            <PillPicker options={whenOptions} value={f.when} onChange={set("when")} />
          </Field>
        </Soft>

        <Soft>
          <Row style={{ gap: 8 }}>
            <Ic i={Camera} size={20} c="brand-500" />
            <T s="font-semibold">{found ? "Photos of the place" : "Photos of the problem"}</T>
          </Row>
          <T s="mb-3 mt-2 text-sm text-navy-500">{found ? "Optional — photos of the site help us prepare." : "Optional — a photo of the damaged area helps us send the right worker with the right tools."}</T>
          <ImagePicker files={photos} onChange={setPhotos} max={4} label="Add photo" />
        </Soft>

        <Soft style={{ gap: 16 }}>
          <Field label="Your name *">
            <Input value={f.name} onChangeText={set("name")} autoComplete="name" />
          </Field>
          <Field label="Mobile number *">
            <Input keyboardType="phone-pad" value={f.phone} onChangeText={set("phone")} placeholder="10-digit mobile" autoComplete="tel" />
          </Field>
          <Field label="Address *">
            <Input multiline minHeight={70} value={f.address} onChangeText={set("address")} placeholder="House no., area, town" autoComplete="street-address" />
          </Field>
          <View>
            <Tap onPress={() => setShowMap((s) => !s)} accessibilityState={{ expanded: showMap }} s="flex-row items-center rounded-2xl bg-navy-50 px-4 py-3" style={{ gap: 8 }}>
              <Ic i={MapPin} c="brand-500" />
              <T s="flex-1 text-sm font-semibold text-navy-800">{location ? `Location: ${location.label}` : "Add location on map (optional)"}</T>
              <Ic i={ChevronDown} style={{ transform: [{ rotate: showMap ? "180deg" : "0deg" }] }} />
            </Tap>
            {showMap && <MapPicker value={location} onChange={setLocation} s="mt-3" />}
          </View>
        </Soft>

        {!!error && <Notice type="error">{error}</Notice>}
        <Btn size="lg" icon={Send} label={busy || "Send request"} busy={!!busy} onPress={submit} />
        <T s="text-center text-xs text-navy-400">We'll call you to confirm the visit.</T>
      </View>
    </Screen>
  );
}
