"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BadgeCheck, Camera, CheckCircle2, ClipboardList, IndianRupee, LogIn, MapPin, Send, UserPlus } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { ImagePicker } from "@/components/dashboard/ImagePicker";
import { TradeBadge } from "@/components/trades/TradeArt";
import { authedFetch, uploadImage } from "@/lib/firebase";
import { compressImage } from "@/lib/compressImage";
import { AvailabilityEstimate } from "@/components/app/AvailabilityEstimate";
import { timeSlots, type GeoPoint, type PublicWorker, type Trade } from "@/lib/trades";
import { cn, isValidIndianPhone } from "@/lib/utils";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";

const card = "rounded-3xl bg-white p-5 shadow-[0_1px_3px_rgba(13,27,56,.12)]";
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/** Web app: send a booking request to one worker — photos, problem, suggestions and working time. */
export function BookWorkerForm({ trade, workerId, area }: { trade: Trade; workerId: string; area: GeoPoint | null }) {
  const { user, profile, loading: authLoading } = useAuth();
  const pathname = usePathname();
  const params = useSearchParams();
  const [worker, setWorker] = useState<PublicWorker | null>(null);
  const [loadError, setLoadError] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [f, setF] = useState({ problem: "", suggestions: "", preferredDate: "", timeSlot: timeSlots[timeSlots.length - 1], address: "", phone: "" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch(`/api/workers?id=${encodeURIComponent(workerId)}`)
      .then((r) => r.json().then((d) => (r.ok ? d : Promise.reject(new Error(d.error || "Worker not found")))))
      .then((d: { worker: PublicWorker }) => setWorker(d.worker))
      .catch((e) => setLoadError(e instanceof Error ? e.message : "Worker not found"));
  }, [workerId]);

  // prefill from the customer's profile once it loads
  useEffect(() => {
    if (profile) setF((s) => ({ ...s, phone: s.phone || profile.phone || "", address: s.address || profile.address || "" }));
  }, [profile]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const next = encodeURIComponent(`${pathname}?${params.toString()}`);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!user) return setError("Please sign in first.");
    if (!f.problem.trim()) return setError("Please describe the problem.");
    if (!f.address.trim()) return setError("Please enter the work address.");
    if (!isValidIndianPhone(f.phone)) return setError("Please enter a valid 10-digit mobile number.");
    try {
      const urls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        setBusy(`Uploading photo ${i + 1} of ${photos.length}…`);
        urls.push(await uploadImage(await compressImage(photos[i]!), `requests/${user.uid}`));
      }
      setBusy("Sending request…");
      await authedFetch("/api/bookings", { method: "POST", body: JSON.stringify({ ...f, workerId, trade: trade.slug, area, photos: urls }) });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your request");
    }
    setBusy("");
  }

  const workerHeader = (
    <div className={cn(card, "flex items-center gap-4")}>
      <TradeBadge trade={trade} className="h-14 w-14" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">Booking request · {trade.title}</p>
        {worker ? (
          <>
            <p className="flex items-center gap-1.5 truncate text-lg font-semibold text-navy-900">
              {worker.name} {worker.verified && <BadgeCheck className="h-5 w-5 shrink-0 text-emerald-500" />}
            </p>
            <p className="flex flex-wrap items-center gap-x-3 text-xs text-navy-500">
              {worker.experience && <span>{worker.experience}</span>}
              <span className="inline-flex items-center">
                {worker.visitCharge ? (
                  <>
                    <IndianRupee className="h-3 w-3" />
                    {worker.visitCharge}
                  </>
                ) : (
                  "Charge on inspection"
                )}
              </span>
            </p>
          </>
        ) : loadError ? (
          <p className="text-sm font-semibold text-rose-600">{loadError}</p>
        ) : (
          <div className="mt-1 h-5 w-40 animate-pulse rounded bg-navy-100" />
        )}
      </div>
    </div>
  );

  if (done)
    return (
      <div className="space-y-4 px-4 pb-8 pt-4">
        <div className={cn(card, "text-center")}>
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h2 className="mt-4 text-xl font-bold">Request sent to {worker?.name ?? "the worker"}!</h2>
          <p className="mt-2 text-navy-500">You&apos;ll see their reply in <b>My bookings</b>. Once they accept, their phone number appears there.</p>
          <AvailabilityEstimate trade={trade} area={area} workerId={workerId} className="mt-5 bg-navy-50/60 shadow-none" />
          <div className="mt-6 grid gap-2">
            <Link href="/dashboard/client" className="btn-primary">
              <ClipboardList className="h-4 w-4" /> My bookings
            </Link>
            <Link href="/home" className="btn-outline">
              Back to home solutions
            </Link>
          </div>
        </div>
      </div>
    );

  return (
    <div className="space-y-4 px-4 pb-8 pt-4">
      {workerHeader}

      {authLoading ? (
        <div className="grid place-items-center py-10">
          <Spinner />
        </div>
      ) : !user ? (
        <div className={cn(card, "text-center")}>
          <p className="text-lg font-semibold text-navy-900">Sign in to send your request</p>
          <p className="mt-1 text-sm text-navy-500">So {worker?.name ?? "the worker"} can reply and you can follow it in My bookings.</p>
          <div className="mt-5 grid gap-2">
            <Link href={`/login?next=${next}`} className="btn-primary">
              <LogIn className="h-4 w-4" /> Sign in
            </Link>
            <Link href={`/register/client?next=${next}`} className="btn-outline">
              <UserPlus className="h-4 w-4" /> Create an account
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className={cn(card, "space-y-3")}>
            <p className="flex items-center gap-2 font-semibold text-navy-900">
              <Camera className="h-5 w-5 text-brand-500" /> Photos of the problem
            </p>
            <p className="-mt-1 text-sm text-navy-500">Take a photo of the damaged area so the worker knows what to bring.</p>
            <ImagePicker files={photos} onChange={setPhotos} max={4} label="Add photo" />
          </div>

          <div className={cn(card, "space-y-4")}>
            <div>
              <label className="label">Describe the problem *</label>
              <textarea className="input min-h-[110px] resize-y" required value={f.problem} onChange={set("problem")} placeholder="What is broken or needed? Since when? Which room / floor?" />
            </div>
            <div>
              <label className="label">Your suggestions / notes</label>
              <textarea className="input min-h-[80px] resize-y" value={f.suggestions} onChange={set("suggestions")} placeholder="Materials you already have, brand you prefer, budget, parking, pets…" />
            </div>
          </div>

          <div className={cn(card, "space-y-4")}>
            <div>
              <label className="label">Preferred date</label>
              <input className="input" type="date" min={today()} value={f.preferredDate} onChange={set("preferredDate")} />
            </div>
            <div>
              <span className="label">Working time</span>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setF((s) => ({ ...s, timeSlot: t }))}
                    className={cn("rounded-2xl border-2 px-3 py-2.5 text-left text-sm font-semibold transition", f.timeSlot === t ? "border-brand-500 bg-brand-50 text-brand-800" : "border-navy-100 bg-white text-navy-700")}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={cn(card, "space-y-4")}>
            {area && (
              <p className="flex items-center gap-2 rounded-2xl bg-navy-50 px-4 py-3 text-sm font-medium text-navy-700">
                <MapPin className="h-4 w-4 text-brand-500" /> Area: {area.label}
              </p>
            )}
            <div>
              <label className="label">Work address *</label>
              <textarea className="input min-h-[70px] resize-y" required value={f.address} onChange={set("address")} placeholder="House no., street, landmark, town" autoComplete="street-address" />
            </div>
            <div>
              <label className="label">Your mobile number *</label>
              <input className="input" required inputMode="tel" value={f.phone} onChange={set("phone")} placeholder="10-digit mobile" autoComplete="tel" />
            </div>
          </div>

          {error && <Alert type="error">{error}</Alert>}
          <button disabled={!!busy || !worker} className="btn-primary w-full py-4 text-base">
            {busy ? <Spinner /> : <Send className="h-5 w-5" />} {busy || "Send booking request"}
          </button>
          <p className="text-center text-xs text-navy-500">
            {worker?.visitCharge ? `You pay ₹${worker.visitCharge} in the app after the work is done.` : "The worker sets the price after seeing the work. You pay in the app when it is done."} The worker sees your name, area, phone and these details.
          </p>
        </form>
      )}
    </div>
  );
}
