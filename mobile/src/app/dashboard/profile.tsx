import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { LogOut, Save } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { AdminLogin } from "@/components/AuthForms";
import { DashboardScreen, useSignOut } from "@/components/Dashboard";
import { Btn, Card, errorText, Field, Input, Notice, Select, T } from "@/components/ui";
import { db } from "@/lib/firebase";
import { tw } from "@/lib/tw";
import type { UserProfile } from "@/lib/types";
import { useWorkTypes } from "@/lib/useWorkTypes";
import { isValidIndianPhone } from "@/lib/utils";

export default function Profile() {
  return <DashboardScreen roles={["client", "worker"]}>{(p) => <Form key={p.uid} profile={p} />}</DashboardScreen>;
}

function Form({ profile }: { profile: UserProfile }) {
  const signOut = useSignOut();
  const workTypes = useWorkTypes();
  const isWorker = profile.role === "worker";
  const [f, setF] = useState({
    name: profile.name || "", phone: profile.phone || "", address: profile.address || "", city: profile.city || "",
    workType: profile.workType || "", experience: profile.experience || "", about: profile.about || "",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function save() {
    if (!f.name.trim()) return setMsg({ ok: false, t: "Enter your full name" });
    if (!isValidIndianPhone(f.phone)) return setMsg({ ok: false, t: "Enter a valid mobile number" });
    setBusy(true);
    setMsg(null);
    try {
      await updateDoc(doc(db, "users", profile.uid), {
        name: f.name.trim(), phone: f.phone.trim(), address: f.address.trim(), city: f.city.trim(), updatedAt: serverTimestamp(),
        ...(isWorker ? { workType: f.workType, experience: f.experience, about: f.about.slice(0, 600) } : {}),
      });
      setMsg({ ok: true, t: "Profile saved" });
    } catch (e) {
      setMsg({ ok: false, t: errorText(e, "Could not save") });
    }
    setBusy(false);
  }

  return (
    <View>
      <T accessibilityRole="header" s="text-3xl font-extrabold">
        My profile
      </T>
      <T s="mt-1 text-navy-500">{profile.email}</T>
      <Card s="mt-8 p-6" style={{ gap: 16 }}>
        <Field label="Full name">
          <Input value={f.name} onChangeText={set("name")} autoComplete="name" />
        </Field>
        <Field label="Mobile">
          <Input keyboardType="phone-pad" value={f.phone} onChangeText={set("phone")} autoComplete="tel" />
        </Field>
        <Field label="City">
          <Input value={f.city} onChangeText={set("city")} />
        </Field>
        <Field label="Address">
          <Input value={f.address} onChangeText={set("address")} autoComplete="street-address" />
        </Field>
        {isWorker && (
          <>
            <Field label="Type of work">
              <Select title="Type of work" value={f.workType} options={workTypes.map((w) => ({ value: w, label: w }))} onChange={set("workType")} />
            </Field>
            <Field label="Experience">
              <Input value={f.experience} onChangeText={set("experience")} />
            </Field>
            <Field label="About">
              <Input multiline minHeight={90} value={f.about} onChangeText={set("about")} />
            </Field>
          </>
        )}
        {msg && <Notice type={msg.ok ? "success" : "error"}>{msg.t}</Notice>}
        <Btn icon={Save} label="Save changes" busy={busy} onPress={save} />
      </Card>
      <Btn v="outline" icon={LogOut} label="Log out" textS="text-rose-600" onPress={signOut} s="mt-6" />
      <View style={tw`mt-3`}>
        <AdminLogin />
      </View>
    </View>
  );
}
