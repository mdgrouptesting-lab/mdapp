"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { fbAuth, firebaseConfigured } from "@/lib/firebase";
import { isAppMode } from "@/lib/appMode";
import { useAuth } from "./AuthProvider";
import { ShieldCheck } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, profile, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [side, setSide] = useState<"worker" | "client">("client");

  useEffect(() => {
    const next = params.get("next") || "";
    let s: "worker" | "client" = "client";
    try {
      if (window.localStorage?.getItem("md-side") === "worker") s = "worker";
    } catch {
      /* storage unavailable */
    }
    if (next.startsWith("/dashboard/worker")) s = "worker";
    if (next.startsWith("/home")) s = "client";
    setSide(s);
  }, [params]);

  useEffect(() => {
    if (authLoading || !user) return;
    const next = params.get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) router.replace(next);
    else router.replace(profile?.role === "admin" ? (isAppMode() ? "/pwa-admin" : "/admin-main") : "/dashboard");
  }, [authLoading, user, profile, params, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseConfigured) return setMsg({ type: "error", text: "Firebase is not configured yet (.env.local)." });
    setLoading(true);
    setMsg(null);
    try {
      await signInWithEmailAndPassword(fbAuth(), email.trim(), password);
    } catch {
      setMsg({ type: "error", text: "Incorrect email or password." });
      setLoading(false);
    }
  }

  async function reset() {
    if (!email) return setMsg({ type: "error", text: "Enter your email above first." });
    try {
      await sendPasswordResetEmail(fbAuth(), email.trim());
      setMsg({ type: "success", text: "Password reset link sent to your email." });
    } catch {
      setMsg({ type: "error", text: "Could not send reset email. Check the address." });
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">Email</label>
        <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label className="label">Password</label>
          <button type="button" onClick={reset} className="mb-1.5 text-xs font-semibold text-brand-600">
            Forgot password?
          </button>
        </div>
        <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </div>
      {msg && <Alert type={msg.type}>{msg.text}</Alert>}
      <button disabled={loading} className="btn-primary w-full py-4 text-base">
        {loading && <Spinner />} Log in
      </button>
      <p className="hidden pt-2 text-center text-sm text-navy-500 app:block">
        {side === "worker" ? "New worker?" : "New here?"}{" "}
        <Link
          href={side === "worker" ? "/register/worker" : `/register/client${params.get("next") ? `?next=${encodeURIComponent(params.get("next")!)}` : ""}`}
          className="font-semibold text-brand-600"
        >
          {side === "worker" ? "Join as a worker" : "Create an account"}
        </Link>
      </p>
      <p className="hidden text-center app:block">
        <Link href="/pwa-admin" className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-600">
          <ShieldCheck className="h-3.5 w-3.5" /> Admin login
        </Link>
      </p>
    </form>
  );
}
