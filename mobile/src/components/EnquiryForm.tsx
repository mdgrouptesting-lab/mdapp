import { CheckCircle2, Lock, Send } from "lucide-react-native";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { api } from "@/lib/api";
import { subsectionLabel } from "@/lib/content/helpers";
import { tw } from "@/lib/tw";
import { isValidIndianPhone } from "@/lib/utils";
import { useSiteContent } from "./ContentProvider";
import { Btn, errorText, Field, Ic, Input, Notice, Row, Select, T } from "./ui";

/** Site-visit / enquiry form. With `service` set, the service is fixed. */
export function EnquiryForm({ service = "" }: { service?: string }) {
  const { services } = useSiteContent();
  const empty = { name: "", phone: "", email: "", address: "", service, requirement: "" };
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const options = useMemo(
    () => [...services.services.map((s) => s.title), ...services.categories.flatMap((c) => c.subsections.map((s) => subsectionLabel(c, s))), "Repair / Maintenance", "Other"].map((x) => ({ value: x, label: x })),
    [services],
  );
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function submit() {
    setError("");
    if (!f.name.trim()) return setError("Please enter your name");
    if (!isValidIndianPhone(f.phone)) return setError("Please enter a valid 10-digit mobile number");
    if (!f.service) return setError("Please select a service");
    if (!f.address.trim()) return setError("Please enter your address");
    if (!f.requirement.trim()) return setError("Please describe your requirement");
    setBusy(true);
    try {
      await api("/api/enquiry", { method: "POST", body: { ...f, source: "pwa" } });
      setDone(true);
      setF(empty);
    } catch (e) {
      setError(errorText(e, "Could not send enquiry"));
    }
    setBusy(false);
  }

  if (done)
    return (
      <View style={tw`items-center py-10`}>
        <View style={tw`h-16 w-16 items-center justify-center rounded-full bg-emerald-100`}>
          <Ic i={CheckCircle2} size={36} c="emerald-600" />
        </View>
        <T s="mt-4 text-2xl font-bold">Thank you!</T>
        <T s="mt-2 text-center text-navy-500">Your enquiry has reached MD Group. Our team will call you shortly.</T>
        <Btn v="outline" label="Send another enquiry" onPress={() => setDone(false)} s="mt-6" />
      </View>
    );

  return (
    <View style={{ gap: 16 }}>
      <Field label="Full name *">
        <Input value={f.name} onChangeText={set("name")} placeholder="Your name" autoComplete="name" />
      </Field>
      <Field label="Phone number *">
        <Input keyboardType="phone-pad" value={f.phone} onChangeText={set("phone")} placeholder="10-digit mobile" autoComplete="tel" />
      </Field>
      <Field label="Email">
        <Input keyboardType="email-address" autoCapitalize="none" value={f.email} onChangeText={set("email")} placeholder="Optional" autoComplete="email" />
      </Field>
      <Field label="Service required *">
        {service ? (
          // chosen on the previous screen — shown, but it cannot be changed here
          <Row s="rounded-xl border border-navy-100 bg-navy-50 px-4 py-3" style={{ gap: 8 }}>
            <T s="flex-1 text-sm text-navy-700">{service}</T>
            <Ic i={Lock} c="navy-400" />
          </Row>
        ) : (
          <Select title="Service required" placeholder="Select a service" value={f.service} options={options} onChange={set("service")} />
        )}
      </Field>
      <Field label="Site address *">
        <Input value={f.address} onChangeText={set("address")} placeholder="House / plot, area, city" autoComplete="street-address" />
      </Field>
      <Field label="Your requirement *">
        <Input multiline minHeight={110} value={f.requirement} onChangeText={set("requirement")} placeholder="E.g. Plot size 30x40, need G+1 house plan and construction estimate…" />
      </Field>
      {!!error && <Notice type="error">{error}</Notice>}
      <View>
        <Btn size="lg" icon={Send} label="Send Enquiry" busy={busy} onPress={submit} />
        <T s="mt-3 text-center text-xs text-navy-400">We usually call back within a few working hours.</T>
      </View>
    </View>
  );
}
