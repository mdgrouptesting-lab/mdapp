import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { AlreadyIn, AuthPage, createAccount, PasswordInput, registerError, TextLink } from "@/components/AuthForms";
import { useAuth } from "@/components/AuthProvider";
import { Btn, Field, Input, Notice, Row, T } from "@/components/ui";
import { pricing } from "@/lib/config";
import { authedApi } from "@/lib/firebase";
import { returnTo, safeNext } from "@/lib/nav";
import { isValidIndianPhone } from "@/lib/utils";

export default function RegisterClient() {
  const next = safeNext(useLocalSearchParams<{ next?: string }>().next);
  const { user, profile } = useAuth();
  const finishing = !!user && !profile; // logged in but profile not created yet
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", address: "", city: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function submit() {
    setError("");
    if (!f.name.trim()) return setError("Enter your full name");
    if (!finishing && !f.email.trim()) return setError("Enter your email address");
    if (!isValidIndianPhone(f.phone)) return setError("Enter a valid 10-digit mobile number");
    if (!finishing && f.password.length < 6) return setError("Password must be at least 6 characters.");
    setBusy(true);
    try {
      if (!finishing) await createAccount(f.name, f.email, f.password);
      const { password: _, ...details } = f;
      await authedApi("/api/auth/register", { method: "POST", body: { ...details, role: "client", source: "pwa" } });
      // e.g. back to the booking the customer started
      returnTo(next || "/home");
    } catch (e) {
      setError(registerError(e));
      setBusy(false);
    }
  }

  return (
    <AuthPage title="Client registration" subtitle="Create your account, activate lifetime membership and report problems anytime.">
      {user && profile && !busy ? (
        <AlreadyIn profile={profile} />
      ) : (
        <View style={{ gap: 16 }}>
          <Row s="justify-between rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3" style={{ gap: 12 }}>
            <T s="flex-1 text-sm font-medium text-navy-700">{pricing.client.label}</T>
            <View style={{ alignItems: "flex-end" }}>
              <T s="font-display text-lg text-brand-700">₹{pricing.client.amount}</T>
              <T s="text-xs font-medium text-navy-500">{pricing.client.period}</T>
            </View>
          </Row>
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
          <Field label="Address">
            <Input value={f.address} onChangeText={set("address")} placeholder="House / street / area" autoComplete="street-address" />
          </Field>
          <Field label="City">
            <Input value={f.city} onChangeText={set("city")} />
          </Field>
          {!!error && <Notice type="error">{error}</Notice>}
          <Btn size="lg" label={finishing && !busy ? "Complete registration" : "Create client account"} busy={busy} onPress={submit} />
          <TextLink lead="Already have an account?" label="Log in" href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} />
        </View>
      )}
    </AuthPage>
  );
}
