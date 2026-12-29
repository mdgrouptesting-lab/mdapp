import { useState } from "react";
import { View } from "react-native";
import { AlreadyIn, AuthPage, createAccount, PasswordInput, registerError, TextLink } from "@/components/AuthForms";
import { useAuth } from "@/components/AuthProvider";
import { HoursPicker, WeekPattern } from "@/components/AvailabilityFields";
import { MapPicker } from "@/components/MapPicker";
import { B, Btn, Field, Input, Notice, Row, T } from "@/components/ui";
import { ChargeInput, ExperiencePicker, RadiusPicker, SkillPicker } from "@/components/WorkerFields";
import { defaultAvailability, describeWeek } from "@/lib/availability";
import { pricing } from "@/lib/config";
import { authedApi } from "@/lib/firebase";
import { returnTo } from "@/lib/nav";
import type { GeoPoint } from "@/lib/trades";
import { tw } from "@/lib/tw";
import { isValidIndianPhone } from "@/lib/utils";

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 16 }}>
      <View style={[tw`flex-row items-start`, { gap: 12 }]}>
        <View style={tw`h-8 w-8 items-center justify-center rounded-full bg-navy-900`}>
          <T s="font-mono text-sm font-bold text-brand-300">{n}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T accessibilityRole="header" s="text-lg leading-8 font-bold">
            {title}
          </T>
          {!!hint && <T s="text-sm text-navy-500">{hint}</T>}
        </View>
      </View>
      {children}
    </View>
  );
}

/** Worker sign-up: skills → details & experience → work area on a map with a radius → working days. */
export default function RegisterWorker() {
  const { user, profile } = useAuth();
  const finishing = !!user && !profile; // logged in but profile not created yet
  const [skills, setSkills] = useState<string[]>([]);
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", experience: "", about: "" });
  const [area, setArea] = useState<GeoPoint | null>(null);
  const [radiusKm, setRadiusKm] = useState(10);
  const [visitCharge, setVisitCharge] = useState("");
  const [availability, setAvailability] = useState(defaultAvailability);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function submit() {
    setError("");
    if (!skills.length) return setError("Select at least one job / skill.");
    if (!f.name.trim()) return setError("Enter your full name.");
    if (!finishing && !f.email.trim()) return setError("Enter your email address.");
    if (!isValidIndianPhone(f.phone)) return setError("Enter a valid 10-digit mobile number.");
    if (!finishing && f.password.length < 6) return setError("Password must be at least 6 characters.");
    if (!f.experience) return setError("Select your work experience.");
    if (!area) return setError("Choose your work area on the map.");
    if (!availability.days.length) return setError("Choose the days you can work.");
    setBusy(true);
    try {
      if (!finishing) await createAccount(f.name, f.email, f.password);
      await authedApi("/api/auth/register", {
        method: "POST",
        body: { role: "worker", source: "pwa", name: f.name, phone: f.phone, experience: f.experience, about: f.about, city: area.label, skills, workArea: { ...area, radiusKm }, visitCharge, availability },
      });
      returnTo("/dashboard/worker");
    } catch (e) {
      setError(registerError(e));
      setBusy(false);
    }
  }

  return (
    <AuthPage title="Worker registration" subtitle="Join MD Group's verified workforce and get regular work.">
      {user && profile && !busy ? (
        <AlreadyIn profile={profile} />
      ) : (
        <View style={{ gap: 36 }}>
          <Step n={1} title="Your skills" hint="Select every job you can do.">
            <SkillPicker value={skills} onChange={setSkills} />
          </Step>

          <Step n={2} title="Your details">
            <Field label="Full name *">
              <Input value={f.name} onChangeText={set("name")} autoComplete="name" />
            </Field>
            {(!finishing || busy) && (
              <Field label="Email *">
                <Input keyboardType="email-address" autoCapitalize="none" autoCorrect={false} value={f.email} onChangeText={set("email")} autoComplete="email" />
              </Field>
            )}
            <Field label="Mobile number *">
              <Input keyboardType="phone-pad" value={f.phone} onChangeText={set("phone")} placeholder="10-digit mobile" autoComplete="tel" />
            </Field>
            {(!finishing || busy) && (
              <Field label="Password *">
                <PasswordInput isNew value={f.password} onChange={set("password")} />
              </Field>
            )}
            <Field label="Work experience *">
              <ExperiencePicker value={f.experience} onChange={set("experience")} />
            </Field>
            <Field label="Starting / visiting charge (₹)">
              <ChargeInput value={visitCharge} onChange={setVisitCharge} />
            </Field>
            <Field label="About your work">
              <Input multiline minHeight={80} value={f.about} onChangeText={set("about")} placeholder="Tools you have, past work, languages…" />
            </Field>
          </Step>

          <Step n={3} title="Your work area" hint="Pick your town or location, then how far you can travel for work.">
            <MapPicker value={area} onChange={setArea} radiusKm={radiusKm} />
            <Field label="Working distance">
              <RadiusPicker value={radiusKm} onChange={setRadiusKm} />
              {area && (
                <T s="mt-2 text-sm text-navy-600">
                  You will get work within <B>{radiusKm} km</B> of <B>{area.label}</B>.
                </T>
              )}
            </Field>
          </Step>

          <Step n={4} title="When can you work?" hint="Tap the days you work, then choose your hours per day.">
            <WeekPattern value={availability} onChange={setAvailability} />
            <Field label="Hours per working day">
              <HoursPicker value={availability.hours} onChange={(hours) => setAvailability((s) => ({ ...s, hours }))} />
              <T s="mt-2 text-sm text-navy-600">{describeWeek(availability)}. Mark holidays or short days later on the calendar in your dashboard.</T>
            </Field>
          </Step>

          <View style={{ gap: 12 }}>
            <Row s="justify-between rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3" style={{ gap: 12 }}>
              <T s="flex-1 text-sm font-medium text-navy-700">After registering, unlock your dashboard</T>
              <T s="font-display text-lg text-brand-700">₹{pricing.worker.amount}</T>
            </Row>
            {!!error && <Notice type="error">{error}</Notice>}
            <Btn size="lg" label={finishing && !busy ? "Complete registration" : "Register as worker"} busy={busy} onPress={submit} />
            <TextLink lead="Already have an account?" label="Log in" href="/login" />
          </View>
        </View>
      )}
    </AuthPage>
  );
}
