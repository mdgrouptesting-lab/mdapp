"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { Check, Eye, EyeOff } from "lucide-react";
import { authedFetch, fbAuth, firebaseConfigured } from "@/lib/firebase";
import { useAuth } from "./AuthProvider";
import { pricing } from "@/lib/config";
import { experienceOptions, radiusOptions, trades, type GeoPoint } from "@/lib/trades";
import { cn, isValidIndianPhone } from "@/lib/utils";
import { TradeBadge } from "@/components/trades/TradeArt";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";

const MapPicker = dynamic(() => import("@/components/trades/MapPicker").then((m) => m.MapPicker), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-2xl bg-navy-100" />,
});

const FIREBASE_ERRORS: Record<string, string> = {
  "auth/email-already-in-use": "This email is already registered. Please log in.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "Please enter a valid email address.",
};

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-900 font-mono text-sm font-bold text-brand-300">{n}</span>
        <div>
          <h2 className="text-lg font-bold leading-8">{title}</h2>
          {hint && <p className="text-sm text-navy-500">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

/** Worker sign-up: skills → details & experience → work area on a map with a radius. */
export function WorkerRegisterForm() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const finishing = !!user && !profile; // logged in but profile not created yet
  const [skills, setSkills] = useState<string[]>([]);
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", experience: "", about: "" });
  const [area, setArea] = useState<GeoPoint | null>(null);
  const [radiusKm, setRadiusKm] = useState(10);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toggle = (slug: string) => setSkills((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!firebaseConfigured) return setError("Firebase is not configured yet (.env.local).");
    if (!skills.length) return setError("Select at least one job / skill.");
    if (!f.name.trim()) return setError("Enter your full name.");
    if (!isValidIndianPhone(f.phone)) return setError("Enter a valid 10-digit mobile number.");
    if (!f.experience) return setError("Select your work experience.");
    if (!area) return setError("Choose your work area on the map.");
    setLoading(true);
    try {
      if (!finishing) {
        const cred = await createUserWithEmailAndPassword(fbAuth(), f.email.trim(), f.password);
        await updateProfile(cred.user, { displayName: f.name });
      }
      await authedFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          role: "worker",
          name: f.name,
          phone: f.phone,
          experience: f.experience,
          about: f.about,
          city: area.label,
          skills,
          workArea: { ...area, radiusKm },
        }),
      });
      router.replace("/dashboard/worker");
    } catch (err) {
      const code = (err as { code?: string })?.code;
      setError(code ? FIREBASE_ERRORS[code] || "Registration failed. Please try again." : err instanceof Error ? err.message : "Registration failed");
      setLoading(false);
    }
  }

  if (user && profile)
    return (
      <Alert type="info">
        You are already logged in as <b>{profile.name}</b>.{" "}
        <Link href="/dashboard" className="font-semibold underline">
          Go to dashboard
        </Link>
      </Alert>
    );

  return (
    <form onSubmit={submit} className="space-y-9">
      <Step n={1} title="Your skills" hint="Select every job you can do.">
        <div className="grid grid-cols-2 gap-2.5">
          {trades.map((t) => {
            const on = skills.includes(t.slug);
            return (
              <button
                key={t.slug}
                type="button"
                onClick={() => toggle(t.slug)}
                aria-pressed={on}
                className={cn(
                  "relative flex items-center gap-3 rounded-2xl border-2 p-2.5 pr-3 text-left transition active:scale-[.98]",
                  on ? "border-brand-500 bg-brand-50 shadow-sm" : "border-navy-100 bg-white hover:border-navy-200",
                )}
              >
                <TradeBadge trade={t} className="h-11 w-11" />
                <span className="min-w-0 flex-1 text-sm font-semibold leading-tight text-navy-900">{t.title}</span>
                <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", on ? "border-brand-500 bg-brand-500 text-white" : "border-navy-200")}>
                  {on && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      </Step>

      <Step n={2} title="Your details">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Full name *</label>
            <input className="input" required value={f.name} onChange={set("name")} autoComplete="name" />
          </div>
          {!finishing && (
            <div>
              <label className="label">Email *</label>
              <input className="input" type="email" required value={f.email} onChange={set("email")} autoComplete="email" />
            </div>
          )}
          <div className={finishing ? "sm:col-span-2" : ""}>
            <label className="label">Mobile number *</label>
            <input className="input" required inputMode="tel" value={f.phone} onChange={set("phone")} placeholder="10-digit mobile" autoComplete="tel" />
          </div>
          {!finishing && (
            <div className="sm:col-span-2">
              <label className="label">Password *</label>
              <div className="relative">
                <input className="input pr-12" type={show ? "text" : "password"} required minLength={6} value={f.password} onChange={set("password")} autoComplete="new-password" />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400" aria-label="Show password">
                  {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
          )}
          <div className="sm:col-span-2">
            <label className="label">Work experience *</label>
            <div className="flex flex-wrap gap-2">
              {experienceOptions.map((x) => (
                <button
                  key={x}
                  type="button"
                  onClick={() => setF((s) => ({ ...s, experience: x }))}
                  className={cn("rounded-full border px-3.5 py-2 text-sm font-medium transition", f.experience === x ? "border-navy-900 bg-navy-900 text-white" : "border-navy-200 bg-white text-navy-700")}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="label">About your work</label>
            <textarea className="input min-h-[80px]" value={f.about} onChange={set("about")} placeholder="Tools you have, past work, languages…" />
          </div>
        </div>
      </Step>

      <Step n={3} title="Your work area" hint="Pick your town or location, then how far you can travel for work.">
        <MapPicker value={area} onChange={setArea} radiusKm={radiusKm} />
        <div>
          <span className="label">Working distance</span>
          <div className="grid grid-cols-5 gap-2">
            {radiusOptions.map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => setRadiusKm(km)}
                className={cn("rounded-xl border-2 py-2.5 text-center text-sm font-bold transition", radiusKm === km ? "border-brand-500 bg-brand-500 text-white" : "border-navy-100 bg-white text-navy-700")}
              >
                {km} km
              </button>
            ))}
          </div>
          {area && (
            <p className="mt-2 text-sm text-navy-600">
              You will get work within <b>{radiusKm} km</b> of <b>{area.label}</b>.
            </p>
          )}
        </div>
      </Step>

      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm">
          <span className="font-medium text-navy-700">After registering, unlock your dashboard</span>
          <span className="font-display text-lg font-bold text-brand-700">₹{pricing.worker.amount}</span>
        </div>
        {error && <Alert type="error">{error}</Alert>}
        <button disabled={loading} className="btn-primary w-full py-4 text-base">
          {loading && <Spinner />} {finishing ? "Complete registration" : "Register as worker"}
        </button>
        <p className="text-center text-sm text-navy-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-600">
            Log in
          </Link>
        </p>
      </div>
    </form>
  );
}
