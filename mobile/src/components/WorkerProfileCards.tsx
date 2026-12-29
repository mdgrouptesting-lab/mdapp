import { Camera, Clock, MapPin, Pencil, Save, ShieldAlert, ShieldCheck, Upload, Wrench } from "lucide-react-native";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useState } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import { authedApi, db } from "@/lib/firebase";
import { uploadPhoto, type Photo } from "@/lib/photos";
import { tradeBySlug, type GeoPoint, type Trade } from "@/lib/trades";
import { tw } from "@/lib/tw";
import type { ServiceRequest, UserProfile } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { MapPicker } from "./MapPicker";
import { ImagePicker } from "./Photos";
import { TradeBadge } from "./TradeArt";
import { ChargeInput, ExperiencePicker, RadiusPicker, SkillPicker } from "./WorkerFields";
import { B, Badge, Btn, Card, Dialog, errorText, Field, Ic, Input, Notice, openUrl, Row, T } from "./ui";

export function WorkProfileCard({ profile }: { profile: UserProfile }) {
  const [editing, setEditing] = useState(false);
  const skills = (profile.skills ?? []).map(tradeBySlug).filter((t): t is Trade => Boolean(t));
  return (
    <Card s="p-6">
      <Row s="justify-between" style={{ gap: 12 }}>
        <Row s="flex-1" style={{ gap: 8 }}>
          <Ic i={Wrench} size={20} c="brand-500" />
          <T accessibilityRole="header" s="flex-1 text-xl font-bold">
            My work profile
          </T>
        </Row>
        <Btn v="outline" size="sm" icon={Pencil} label="Edit" onPress={() => setEditing(true)} />
      </Row>
      {(!skills.length || !profile.workArea) && (
        <Notice type="warning" s="mt-4">
          Add your skills and work area so customers near you can find and book you.
        </Notice>
      )}
      <T s="mt-3 text-sm text-navy-600">
        Starting charge: <B>{profile.visitCharge ? `₹${profile.visitCharge}` : "on inspection"}</B>
      </T>
      {skills.length > 0 && (
        <View style={[tw`mt-4 flex-row flex-wrap`, { gap: 8 }]}>
          {skills.map((t) => (
            <Row key={t.slug} s="rounded-full border border-navy-100 bg-white py-1 pl-1 pr-3" style={{ gap: 8 }}>
              <TradeBadge trade={t} size={28} />
              <T s="text-sm font-semibold">{t.title}</T>
            </Row>
          ))}
        </View>
      )}
      {profile.workArea && (
        <Row s="mt-4" style={{ gap: 8 }}>
          <Ic i={MapPin} c="brand-500" />
          <T s="flex-1 text-sm text-navy-600">
            Works within <B>{profile.workArea.radiusKm} km</B> of <B>{profile.workArea.label}</B>
          </T>
        </Row>
      )}
      {editing && <WorkProfileEditor profile={profile} onClose={() => setEditing(false)} />}
    </Card>
  );
}

/** Worker edits skills, experience, starting charge, work area + distance — what customers see. */
function WorkProfileEditor({ profile, onClose }: { profile: UserProfile; onClose: () => void }) {
  const at = profile.workArea;
  const [skills, setSkills] = useState<string[]>(profile.skills ?? []);
  const [experience, setExperience] = useState(profile.experience ?? "");
  const [visitCharge, setVisitCharge] = useState(profile.visitCharge ? String(profile.visitCharge) : "");
  const [about, setAbout] = useState(profile.about ?? "");
  const [area, setArea] = useState<GeoPoint | null>(at ? { lat: at.lat, lng: at.lng, label: at.label } : null);
  const [radiusKm, setRadiusKm] = useState(at?.radiusKm ?? 10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setError("");
    if (!skills.length) return setError("Select at least one skill.");
    if (!area) return setError("Choose your work area on the map.");
    setBusy(true);
    try {
      await authedApi("/api/worker/profile", { method: "PATCH", body: { skills, experience, visitCharge, about, workArea: { ...area, radiusKm } } });
      onClose();
    } catch (e) {
      setError(errorText(e, "Could not save"));
      setBusy(false);
    }
  }

  return (
    <Dialog onClose={onClose} title="Edit work profile">
      <View style={{ gap: 24 }}>
        <Field label="Skills">
          <SkillPicker value={skills} onChange={setSkills} />
        </Field>
        <Field label="Work experience">
          <ExperiencePicker value={experience} onChange={setExperience} />
        </Field>
        <Field label="Starting / visiting charge (₹)">
          <ChargeInput value={visitCharge} onChange={setVisitCharge} />
        </Field>
        <Field label="Work area">
          <MapPicker value={area} onChange={setArea} radiusKm={radiusKm} />
        </Field>
        <Field label="Working distance">
          <RadiusPicker value={radiusKm} onChange={setRadiusKm} />
        </Field>
        <Field label="About your work">
          <Input multiline minHeight={80} value={about} onChangeText={setAbout} />
        </Field>
        {!!error && <Notice type="error">{error}</Notice>}
        <Btn size="lg" icon={Save} label="Save work profile" busy={busy} onPress={save} />
      </View>
    </Dialog>
  );
}

export function VerificationCard({ profile }: { profile: UserProfile }) {
  const v = profile.verification || { status: "not_submitted" as const, note: "" };
  const [idFile, setIdFile] = useState<Photo[]>([]);
  const [work, setWork] = useState<Photo[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  if (v.status === "verified" || v.status === "pending") {
    const ok = v.status === "verified";
    return (
      <Row s={`rounded-3xl border p-6 ${ok ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`} style={{ gap: 16 }}>
        <Ic i={ok ? ShieldCheck : Clock} size={40} c={ok ? "emerald-600" : "amber-600"} />
        <View style={{ flex: 1 }}>
          <T s={`font-bold ${ok ? "text-emerald-900" : "text-amber-900"}`}>{ok ? "Verified by MD Group" : "Verification pending"}</T>
          <T s={`text-sm ${ok ? "text-emerald-700" : "text-amber-800"}`}>{ok ? "Your profile is approved. You can receive jobs." : "MD Group is reviewing your ID and work photos."}</T>
        </View>
      </Row>
    );
  }

  async function submit() {
    setError("");
    if (!idFile.length) return setError("Please upload a photo of your ID proof (Aadhaar / Voter ID / DL)");
    if (!work.length) return setError("Please upload at least one photo of your work");
    try {
      setBusy("Uploading ID proof…");
      const idProofUrl = await uploadPhoto(idFile[0], `workers/${profile.uid}`);
      const workPhotos: string[] = [];
      for (let i = 0; i < work.length; i++) {
        setBusy(`Uploading work photo ${i + 1}/${work.length}…`);
        workPhotos.push(await uploadPhoto(work[i], `workers/${profile.uid}`));
      }
      setBusy("Submitting…");
      await updateDoc(doc(db, "users", profile.uid), { verification: { status: "pending", idProofUrl, workPhotos, note: "" }, updatedAt: serverTimestamp() });
    } catch (e) {
      setError(errorText(e, "Upload failed"));
    }
    setBusy("");
  }

  return (
    <Card s="p-6">
      <View style={[tw`flex-row items-start`, { gap: 16 }]}>
        <View style={tw`h-12 w-12 items-center justify-center rounded-2xl bg-brand-50`}>
          <Ic i={ShieldAlert} size={24} c="brand-600" />
        </View>
        <View style={{ flex: 1 }}>
          <T accessibilityRole="header" s="text-xl font-bold">
            Get verified by MD Group
          </T>
          <T s="text-sm text-navy-500">Upload your ID proof and photos of your past work. The company will verify and approve your profile.</T>
        </View>
      </View>
      {v.status === "rejected" && (
        <Notice type="error" s="mt-3">
          Verification rejected{v.note ? `: ${v.note}` : ""}. Please upload again.
        </Notice>
      )}
      <Field label="ID proof *" s="mt-6">
        <ImagePicker files={idFile} onChange={setIdFile} max={1} label="ID photo" />
      </Field>
      <Field label="Work photos *" s="mt-6">
        <ImagePicker files={work} onChange={setWork} max={4} label="Work photo" />
      </Field>
      {!!error && (
        <Notice type="error" s="mt-4">
          {error}
        </Notice>
      )}
      <Btn v="dark" icon={Upload} label={busy || "Submit for verification"} busy={!!busy} onPress={submit} s="mt-6 self-start" />
    </Card>
  );
}

/** A job MD Group assigned to this worker. */
export function JobCard({ job, uid }: { job: ServiceRequest; uid: string }) {
  const [files, setFiles] = useState<Photo[]>([]);
  const [note, setNote] = useState(job.workerNote || "");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const canWork = job.status === "assigned" || job.status === "in_progress";
  const save = (data: Record<string, unknown>) => updateDoc(doc(db, "serviceRequests", job.id), { ...data, updatedAt: serverTimestamp() });

  async function start() {
    setBusy("Updating…");
    setError("");
    try {
      await save({ status: "in_progress" });
    } catch (e) {
      setError(errorText(e, "Failed"));
    }
    setBusy("");
  }

  async function submitWork() {
    setError("");
    if (!files.length) return setError("Upload at least one photo of the completed work");
    try {
      const urls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        setBusy(`Uploading ${i + 1}/${files.length}…`);
        urls.push(await uploadPhoto(files[i], `jobs/${job.id}/${uid}`));
      }
      setBusy("Submitting…");
      await save({ workerImages: [...(job.workerImages || []), ...urls], workerNote: note.slice(0, 1000), status: "work_submitted" });
      setFiles([]);
      setOpen(false);
    } catch (e) {
      setError(errorText(e, "Failed"));
    }
    setBusy("");
  }

  return (
    <View style={tw`rounded-2xl border border-navy-100 p-5`}>
      <View style={[tw`flex-row items-start justify-between`, { gap: 12 }]}>
        <View style={{ flex: 1 }}>
          <T s="font-bold">{job.problem}</T>
          <View style={[tw`mt-1 flex-row items-start`, { gap: 6 }]}>
            <Ic i={MapPin} c="navy-500" style={{ marginTop: 2 }} />
            <T s="flex-1 text-sm text-navy-500">{job.address}</T>
          </View>
        </View>
        <Badge value={job.status} />
      </View>
      {!!job.description && <T s="mt-3 text-sm text-navy-600">{job.description}</T>}
      {!!job.adminNote && <T s="mt-2 rounded-lg bg-navy-50 p-2 text-xs text-navy-600">Company note: {job.adminNote}</T>}
      {!!job.images?.length && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`mt-3`} contentContainerStyle={{ gap: 8 }}>
          {job.images.map((u) => (
            <Pressable key={u} accessibilityLabel="Open photo" onPress={() => openUrl(u)}>
              <Image source={{ uri: u }} style={tw`h-16 w-16 rounded-lg`} />
            </Pressable>
          ))}
        </ScrollView>
      )}
      <T s="mt-3 text-xs text-navy-400">Assigned · {formatDate(job.updatedAt, true)}</T>
      {!!error && (
        <Notice type="error" s="mt-3">
          {error}
        </Notice>
      )}
      {canWork && (
        <View style={[tw`mt-4 flex-row flex-wrap`, { gap: 8 }]}>
          {job.status === "assigned" && <Btn v="outline" size="sm" label="Start work" disabled={!!busy} onPress={start} />}
          <Btn size="sm" icon={Camera} label="Upload completed work" onPress={() => setOpen((o) => !o)} />
        </View>
      )}
      {open && canWork && (
        <View style={[tw`mt-4 rounded-xl bg-navy-50 p-4`, { gap: 12 }]}>
          <ImagePicker files={files} onChange={setFiles} max={6} label="Photo" />
          <Input multiline minHeight={70} placeholder="Note for the company (optional)" value={note} onChangeText={setNote} />
          <Btn v="dark" size="sm" icon={Upload} label={busy || "Submit for company verification"} busy={!!busy} onPress={submitWork} s="self-start" />
        </View>
      )}
    </View>
  );
}
