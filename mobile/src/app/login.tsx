import { useIsFocused, useLocalSearchParams } from "expo-router";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { AdminLogin, AuthPage, PasswordInput, TextLink } from "@/components/AuthForms";
import { useAuth } from "@/components/AuthProvider";
import { Btn, Field, Input, Notice, T } from "@/components/ui";
import { auth } from "@/lib/firebase";
import { replace, returnTo, safeNext } from "@/lib/nav";
import { loadSide, type Side } from "@/lib/storage";

export default function Login() {
  const next = safeNext(useLocalSearchParams<{ next?: string }>().next);
  const { user, profile, loading } = useAuth();
  const focused = useIsFocused();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [side, setSide] = useState<Side>("client");

  useEffect(() => {
    void loadSide().then((s) => setSide(next.startsWith("/dashboard/worker") ? "worker" : next.startsWith("/home") ? "client" : s));
  }, [next]);

  useEffect(() => {
    if (loading || !user || !focused) return;
    if (next) returnTo(next);
    else replace(profile?.role === "admin" ? "/pwa-admin" : "/dashboard");
  }, [loading, user, profile, next, focused]);

  async function submit() {
    if (!email.trim() || !password) return setMsg({ type: "error", text: "Enter your email and password." });
    setBusy(true);
    setMsg(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) {
      const offline = (e as { code?: string })?.code === "auth/network-request-failed";
      setMsg({ type: "error", text: offline ? "No internet connection. Please try again." : "Incorrect email or password." });
      setBusy(false);
    }
  }

  async function reset() {
    if (!email.trim()) return setMsg({ type: "error", text: "Enter your email above first." });
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMsg({ type: "success", text: "Password reset link sent to your email." });
    } catch {
      setMsg({ type: "error", text: "Could not send reset email. Check the address." });
    }
  }

  return (
    <AuthPage title="Welcome back" subtitle="Log in to your MD Group account.">
      <View style={{ gap: 16 }}>
        <Field label="Email">
          <Input keyboardType="email-address" autoCapitalize="none" autoCorrect={false} value={email} onChangeText={setEmail} autoComplete="email" />
        </Field>
        <Field
          label="Password"
          right={
            <Pressable accessibilityRole="button" hitSlop={10} onPress={reset}>
              <T s="mb-1.5 text-xs font-semibold text-brand-600">Forgot password?</T>
            </Pressable>
          }
        >
          <PasswordInput value={password} onChange={setPassword} />
        </Field>
        {msg && <Notice type={msg.type}>{msg.text}</Notice>}
        <Btn size="lg" label="Log in" busy={busy} onPress={submit} />
        {side === "worker" ? (
          <TextLink lead="New worker?" label="Join as a worker" href="/register/worker" />
        ) : (
          <TextLink lead="New here?" label="Create an account" href={`/register/client${next ? `?next=${encodeURIComponent(next)}` : ""}`} />
        )}
        <AdminLogin />
      </View>
    </AuthPage>
  );
}
