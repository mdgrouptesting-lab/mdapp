"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Camera, CheckCircle2, ChevronDown, MapPin, Phone, Send } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useSiteInfo } from "@/components/content/SiteContentProvider";
import { TradeTileArt } from "@/components/trades/TradeArt";
import { ImagePicker } from "@/components/dashboard/ImagePicker";
import { AvailabilityEstimate, savedArea } from "@/components/app/AvailabilityEstimate";
import { fbAuth, firebaseConfigured, uploadImage } from "@/lib/firebase";
import { compressImage } from "@/lib/compressImage";
import { trades, type GeoPoint, type Trade } from "@/lib/trades";
import { cn, isValidIndianPhone } from "@/lib/utils";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";

const MapPicker = dynamic(() => import("@/components/trades/MapPicker").then((m) => m.MapPicker), {
  ssr: false,
  loading: () => <div className="h-56 animate-pulse rounded-2xl bg-navy-100" />,
});

const whenOptions = ["As soon as possible", "Today", "Tomorrow", "This week"];

/** signed in → straight to Firebase Storage; guest (or if that fails) → through our server */
async function uploadPhoto(file: File): Promise<string> {
  const small = await compressImage(file);
  const user = firebaseConfigured ? fbAuth().currentUser : null;
  if (user) {
    try {
      return await uploadImage(small, `requests/${user.uid}`);
    } catch {
      /* fall back to the server upload */
    }
  }
  const body = new FormData();
  body.append("file", small);
  const res = await fetch("/api/uploads", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || "Could not upload the photo");
  return data.url as string;
}

/** Web app: request a home-service worker for one trade (separate from the website's booking form). */
export function HomeRequestForm({ trade, service }: { trade: Trade; service?: string }) {
  const { profile } = useAuth();
  const info = useSiteInfo();
  const [f, setF] = useState({ name: profile?.name ?? "", phone: profile?.phone ?? "", address: profile?.address ?? "", problem: "", when: whenOptions[0], website: "" });
  const [location, setLocation] = useState<GeoPoint | null>(null);
  // start from the area chosen on Home solutions, so workers there see this request
  useEffect(() => {
    const a = savedArea();
    if (a) setLocation((l) => l ?? a);
  }, []);
  const [showMap, setShowMap] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyText, setBusyText] = useState("");
  const [doneArea, setDoneArea] = useState<GeoPoint | null>(null);
  const [error, setError] = useState("");
  const [doneId, setDoneId] = useState("");

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!f.name.trim()) return setError("Please enter your name.");
    if (!isValidIndianPhone(f.phone)) return setError("Please enter a valid 10-digit mobile number.");
    if (!f.address.trim()) return setError("Please enter your address.");
    if (!f.problem.trim()) return setError("Please tell us what the problem is.");
    setLoading(true);
    try {
      const urls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        setBusyText(`Uploading photo ${i + 1} of ${photos.length}…`);
        urls.push(await uploadPhoto(photos[i]!));
      }
      setBusyText("Sending request…");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const user = firebaseConfigured ? fbAuth().currentUser : null;
      if (user) headers.Authorization = `Bearer ${await user.getIdToken()}`;
      const res = await fetch("/api/home-requests", { method: "POST", headers, body: JSON.stringify({ ...f, ...(service ? { service } : { trade: trade.slug }), location, photos: urls }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not send your request");
      setDoneArea(location ?? savedArea());
      setDoneId(String(data.id || ""));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
    setBusyText("");
    setLoading(false);
  }

  const header = (
    <div className="relative isolate overflow-hidden rounded-b-[32px] px-5 pb-6 pt-5 text-white">
      <TradeTileArt trade={trade} index={Math.max(0, trades.findIndex((t) => t.slug === trade.slug))} />
      <div className="relative mt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/80">{service ? "MD Group service" : "Home service request"}</p>
        <h1 className="mt-1 text-2xl font-bold leading-tight">{trade.title}</h1>
        <p className="mt-1 text-sm text-white/85">{trade.short}</p>
      </div>
    </div>
  );

  if (doneId)
    return (
      <div className="pb-8">
        {header}
        <div className="mx-4 mt-6 rounded-3xl bg-white p-6 text-center shadow-[0_1px_3px_rgba(13,27,56,.12)]">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h2 className="mt-4 text-xl font-bold">Request sent!</h2>
          <p className="mt-2 text-navy-500">MD Group will call you on <b>{f.phone}</b> shortly to confirm the visit.</p>
          <p className="mt-3 font-mono text-xs text-navy-400">Request no. {doneId.slice(0, 8).toUpperCase()}</p>
          {!service && <AvailabilityEstimate trade={trade} area={doneArea} className="mt-5 bg-navy-50/60 shadow-none" />}
          <div className="mt-6 grid gap-2">
            <Link href="/home" className="btn-primary">
              Back to home solutions
            </Link>
            {info.phoneHref && (
              <a href={info.phoneHref} className="btn-outline">
                <Phone className="h-4 w-4" /> Call MD Group
              </a>
            )}
          </div>
        </div>
      </div>
    );

  return (
    <div className="pb-8">
      {header}
      <form onSubmit={submit} className="mx-4 mt-5 space-y-4">
        <input type="text" name="website" value={f.website} onChange={set("website")} className="hidden" tabIndex={-1} autoComplete="off" />
        <div className="space-y-4 rounded-3xl bg-white p-5 shadow-[0_1px_3px_rgba(13,27,56,.12)]">
          <div>
            <label className="label">{service ? "What do you need? *" : "What is the problem? *"}</label>
            <textarea className="input min-h-[110px] resize-y" required value={f.problem} onChange={set("problem")} placeholder={service ? "Tell us about your plot, building or project…" : `Tell us what you need the ${trade.title.toLowerCase()} for…`} />
          </div>
          <div>
            <span className="label">When do you need it?</span>
            <div className="flex flex-wrap gap-2">
              {whenOptions.map((w) => (
                <button key={w} type="button" onClick={() => setF((s) => ({ ...s, when: w }))} className={cn("rounded-full border px-3.5 py-2 text-sm font-medium transition", f.when === w ? "border-navy-900 bg-navy-900 text-white" : "border-navy-200 bg-white text-navy-700")}>
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-3xl bg-white p-5 shadow-[0_1px_3px_rgba(13,27,56,.12)]">
          <p className="flex items-center gap-2 font-semibold text-navy-900">
            <Camera className="h-5 w-5 text-brand-500" /> {service ? "Photos of the place" : "Photos of the problem"}
          </p>
          <p className="-mt-1 text-sm text-navy-500">{service ? "Optional — photos of the site help us prepare." : "Optional — a photo of the damaged area helps us send the right worker with the right tools."}</p>
          <ImagePicker files={photos} onChange={setPhotos} max={4} label="Add photo" />
        </div>

        <div className="space-y-4 rounded-3xl bg-white p-5 shadow-[0_1px_3px_rgba(13,27,56,.12)]">
          <div>
            <label className="label">Your name *</label>
            <input className="input" required value={f.name} onChange={set("name")} autoComplete="name" />
          </div>
          <div>
            <label className="label">Mobile number *</label>
            <input className="input" required inputMode="tel" value={f.phone} onChange={set("phone")} placeholder="10-digit mobile" autoComplete="tel" />
          </div>
          <div>
            <label className="label">Address *</label>
            <textarea className="input min-h-[70px] resize-y" required value={f.address} onChange={set("address")} placeholder="House no., area, town" autoComplete="street-address" />
          </div>
          <div>
            <button type="button" onClick={() => setShowMap((s) => !s)} className="flex w-full items-center justify-between rounded-2xl bg-navy-50 px-4 py-3 text-left text-sm font-semibold text-navy-800">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-500" /> {location ? `Location: ${location.label}` : "Add location on map (optional)"}
              </span>
              <ChevronDown className={cn("h-4 w-4 transition", showMap && "rotate-180")} />
            </button>
            {showMap && <MapPicker value={location} onChange={setLocation} className="mt-3" />}
          </div>
        </div>

        {error && <Alert type="error">{error}</Alert>}
        <button disabled={loading} className="btn-primary w-full py-4 text-base">
          {loading ? <Spinner /> : <Send className="h-5 w-5" />} {busyText || "Send request"}
        </button>
        <p className="text-center text-xs text-navy-400">We&apos;ll call you to confirm the visit.</p>
      </form>
    </div>
  );
}
