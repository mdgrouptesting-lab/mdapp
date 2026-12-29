import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { Eye, EyeOff, ShieldCheck } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { auth } from "@/lib/firebase";
import { push } from "@/lib/nav";
import { tw } from "@/lib/tw";
import type { UserProfile } from "@/lib/types";
import { B, Btn, Ic, Input, Notice, Row, Screen, T } from "./ui";

export function AuthPage({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <Screen s="px-4 py-6">
      <View style={{ width: "100%", maxWidth: 512, alignSelf: "center" }}>
        <T accessibilityRole="header" s="text-2xl font-medium">
          {title}
        </T>
        <T s="mb-8 mt-2 text-navy-500">{subtitle}</T>
        {children}
      </View>
    </Screen>
  );
}

export function PasswordInput({ value, onChange, isNew }: { value: string; onChange: (v: string) => void; isNew?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <View style={tw`justify-center`}>
      <Input secureTextEntry={!show} autoCapitalize="none" autoCorrect={false} value={value} onChangeText={onChange} autoComplete={isNew ? "new-password" : "current-password"} style={{ paddingRight: 48 }} />
      <Pressable accessibilityRole="button" accessibilityLabel={show ? "Hide password" : "Show password"} hitSlop={10} onPress={() => setShow((s) => !s)} style={tw`absolute right-3`}>
        <Ic i={show ? EyeOff : Eye} size={20} c="navy-400" />
      </Pressable>
    </View>
  );
}

export const TextLink = ({ lead, label, href }: { lead: string; label: string; href: string }) => (
  <Row s="flex-wrap justify-center">
    <T s="text-sm text-navy-500">{lead} </T>
    <Pressable accessibilityRole="link" hitSlop={10} onPress={() => push(href)}>
      <T s="text-sm font-semibold text-brand-600">{label}</T>
    </Pressable>
  </Row>
);

export const AlreadyIn = ({ profile }: { profile: UserProfile }) => (
  <View style={{ gap: 12 }}>
    <Notice>
      You are already logged in as <B>{profile.name}</B>.
    </Notice>
    <Btn v="outline" label="Go to dashboard" onPress={() => push("/dashboard")} />
  </View>
);

export async function createAccount(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });
}

const FIREBASE_ERRORS: Record<string, string> = {
  "auth/email-already-in-use": "This email is already registered. Please log in.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/network-request-failed": "No internet connection. Please try again.",
};
export function registerError(e: unknown) {
  const code = (e as { code?: string })?.code;
  return code ? FIREBASE_ERRORS[code] || "Registration failed. Please try again." : e instanceof Error ? e.message : "Registration failed";
}

/** Opens the PWA admin, which asks for its own email and password. */
export const AdminLogin = () => <Btn v="outline" size="sm" icon={ShieldCheck} label="Admin login" onPress={() => push("/pwa-admin")} s="self-center" />;
