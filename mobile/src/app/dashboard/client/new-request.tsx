import { CheckCircle2, Send } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { DashboardScreen, MembershipCard } from "@/components/Dashboard";
import { ImagePicker } from "@/components/Photos";
import { Btn, Card, errorText, Field, Ic, Input, Notice, Select, T, Tap } from "@/components/ui";
import { authedApi } from "@/lib/firebase";
import { returnTo } from "@/lib/nav";
import { uploadPhoto, type Photo } from "@/lib/photos";
import { tw } from "@/lib/tw";
import type { UserProfile } from "@/lib/types";
import { isSubscriptionActive, isValidIndianPhone } from "@/lib/utils";
import { problemTypes } from "@/lib/workTypes";

const times = ["Morning (9–12)", "Afternoon (12–4)", "Evening (4–7)"];

export default function NewRequest() {
  return (
    <DashboardScreen roles={["client"]}>
      {(p) =>
        isSubscriptionActive(p.subscription) ? (
          <Form profile={p} />
        ) : (
          <View style={{ gap: 24 }}>
            <T accessibilityRole="header" s="text-3xl font-extrabold">
              Report a problem
            </T>
            <MembershipCard profile={p} />
          </View>
        )
      }
    </DashboardScreen>
  );
}

function Form({ profile }: { profile: UserProfile }) {
  const [files, setFiles] = useState<Photo[]>([]);
  const [f, setF] = useState({ problem: "", description: "", address: [profile.address, profile.city].filter(Boolean).join(", "), phone: profile.phone || "", preferredTime: "" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function submit() {
    setError("");
    if (!f.problem) return setError("Please choose the problem type");
    if (!f.address.trim()) return setError("Please enter the site address");
    if (!isValidIndianPhone(f.phone)) return setError("Please enter a valid 10-digit mobile number");
    try {
      const urls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        setBusy(`Uploading photo ${i + 1} of ${files.length}…`);
        urls.push(await uploadPhoto(files[i], `requests/${profile.uid}`));
      }
      setBusy("Sending to MD Group…");
      await authedApi("/api/requests", { method: "POST", body: { ...f, images: urls, source: "pwa" } });
      setDone(true);
    } catch (e) {
      setError(errorText(e, "Could not submit"));
    }
    setBusy("");
  }

  if (done)
    return (
      <Card s="items-center p-10">
        <Ic i={CheckCircle2} size={64} c="emerald-500" />
        <T s="mt-4 text-2xl font-bold">Request sent!</T>
        <T s="mt-2 text-center text-navy-500">MD Group has received your problem and photos. Our team will call you shortly on {f.phone}.</T>
        <View style={[tw`mt-8`, { gap: 12 }]}>
          <Btn v="dark" label="View my requests" onPress={() => returnTo("/dashboard/client")} />
          <Btn
            v="outline"
            label="Report another"
            onPress={() => {
              setDone(false);
              setFiles([]);
              setF((s) => ({ ...s, problem: "", description: "", preferredTime: "" }));
            }}
          />
        </View>
      </Card>
    );

  return (
    <View>
      <Tap onPress={() => returnTo("/dashboard/client")} hitSlop={8} s="self-start rounded-lg">
        <T s="text-sm text-navy-500">← Back</T>
      </Tap>
      <T accessibilityRole="header" s="mt-2 text-3xl font-extrabold">
        Report a problem
      </T>
      <T s="mt-1 text-navy-500">Upload photos and choose the problem. The company gets it instantly and will call you.</T>
      <Card s="mt-8 p-6" style={{ gap: 24 }}>
        <Field label="What is the problem? *">
          <View style={{ gap: 8 }}>
            {problemTypes.map((p) => {
              const on = f.problem === p;
              return (
                <View key={p} style={{ borderRadius: 12, boxShadow: on ? "0 0 0 4px #ffecc6" : undefined }}>
                  <Tap accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => set("problem")(p)} s={`flex-row items-center rounded-xl border px-4 py-3 ${on ? "border-brand-400 bg-brand-50" : "border-navy-100 bg-white"}`} style={{ gap: 12 }}>
                    <View style={tw.style("h-4 w-4 items-center justify-center rounded-full border", on ? "border-brand-500" : "border-navy-300")}>{on && <View style={tw`h-2 w-2 rounded-full bg-brand-500`} />}</View>
                    <T s="flex-1 text-sm font-medium">{p}</T>
                  </Tap>
                </View>
              );
            })}
          </View>
        </Field>
        <Field label="Photos of the problem">
          <ImagePicker files={files} onChange={setFiles} />
        </Field>
        <Field label="Describe the problem">
          <Input multiline minHeight={110} value={f.description} onChangeText={set("description")} placeholder="Where is it, since when, how big…" />
        </Field>
        <Field label="Site address *">
          <Input value={f.address} onChangeText={set("address")} autoComplete="street-address" />
        </Field>
        <Field label="Contact number *">
          <Input keyboardType="phone-pad" value={f.phone} onChangeText={set("phone")} autoComplete="tel" />
        </Field>
        <Field label="Best time to call">
          <Select title="Best time to call" value={f.preferredTime} onChange={set("preferredTime")} options={[{ value: "", label: "Any time" }, ...times.map((t) => ({ value: t, label: t }))]} />
        </Field>
        {!!error && <Notice type="error">{error}</Notice>}
        <Btn size="lg" icon={Send} label={busy || "Send to MD Group"} busy={!!busy} onPress={submit} />
      </Card>
    </View>
  );
}
