"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Save } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { ChargeInput, ExperiencePicker, RadiusPicker, SkillPicker } from "@/components/trades/WorkerFields";
import { authedFetch } from "@/lib/firebase";
import type { GeoPoint } from "@/lib/trades";
import type { UserProfile } from "@/lib/types";

const MapPicker = dynamic(() => import("@/components/trades/MapPicker").then((m) => m.MapPicker), {
  ssr: false,
  loading: () => <div className="h-56 animate-pulse rounded-2xl bg-navy-100" />,
});

/** Worker edits skills, experience, starting charge, work area + distance — what customers see. */
export function WorkProfileEditor({ profile, open, onClose }: { profile: UserProfile; open: boolean; onClose: () => void }) {
  const [skills, setSkills] = useState<string[]>(profile.skills ?? []);
  const [experience, setExperience] = useState(profile.experience ?? "");
  const [visitCharge, setVisitCharge] = useState(profile.visitCharge ? String(profile.visitCharge) : "");
  const [about, setAbout] = useState(profile.about ?? "");
  const [area, setArea] = useState<GeoPoint | null>(profile.workArea ? { lat: profile.workArea.lat, lng: profile.workArea.lng, label: profile.workArea.label } : null);
  const [radiusKm, setRadiusKm] = useState(profile.workArea?.radiusKm ?? 10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setError("");
    if (!skills.length) return setError("Select at least one skill.");
    if (!area) return setError("Choose your work area on the map.");
    setBusy(true);
    try {
      await authedFetch("/api/worker/profile", {
        method: "PATCH",
        body: JSON.stringify({ skills, experience, visitCharge, about, workArea: { ...area, radiusKm } }),
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    }
    setBusy(false);
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit work profile">
      <div className="space-y-6">
        <div>
          <p className="label">Skills</p>
          <SkillPicker value={skills} onChange={setSkills} />
        </div>
        <div>
          <p className="label">Work experience</p>
          <ExperiencePicker value={experience} onChange={setExperience} />
        </div>
        <div>
          <p className="label">Starting / visiting charge (₹)</p>
          <ChargeInput value={visitCharge} onChange={setVisitCharge} />
        </div>
        <div>
          <p className="label">Work area</p>
          <MapPicker value={area} onChange={setArea} radiusKm={radiusKm} />
          <p className="label mt-4">Working distance</p>
          <RadiusPicker value={radiusKm} onChange={setRadiusKm} />
        </div>
        <div>
          <label className="label">About your work</label>
          <textarea className="input min-h-[80px]" value={about} onChange={(e) => setAbout(e.target.value)} />
        </div>
        {error && <Alert type="error">{error}</Alert>}
        <button onClick={save} disabled={busy} className="btn-primary w-full py-3.5">
          {busy ? <Spinner /> : <Save className="h-4 w-4" />} Save work profile
        </button>
      </div>
    </Modal>
  );
}
