"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImageUp, Pencil, QrCode } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { pwaAdminFetch } from "@/lib/firebase";
import { isUpiId, parseUpiQr } from "@/lib/upi";
import { formatDate } from "@/lib/utils";

type Saved = { qr: string; upiId: string; payeeName: string; sample: boolean; updatedAt: number | null; updatedBy: string; test: boolean };

/** Reads the text of a QR code in a picture (tries a few sizes: big phone photos often read better when smaller). */
async function readQr(file: File): Promise<string | null> {
  const [{ default: jsQR }, bitmap] = await Promise.all([import("jsqr"), createImageBitmap(file)]);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  for (const size of [900, 500, 1600]) {
    const k = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * k);
    canvas.height = Math.round(bitmap.height * k);
    ctx.fillStyle = "#fff"; // transparent PNGs
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const found = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
    if (found?.data) return found.data;
  }
  return null;
}

/** App admin only: the QR code customers and workers see for every payment in the app. */
export function PaymentQrCard() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [form, setForm] = useState<{ upiId: string; payeeName: string } | null>(null);
  const [busy, setBusy] = useState<"" | "read" | "save">("");
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const picker = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      setSaved(await pwaAdminFetch("/api/pwa-admin/payment-qr"));
    } catch (e) {
      setMsg({ type: "error", text: e instanceof Error ? e.message : "Could not load the payment QR" });
    }
  }, []);
  useEffect(() => void load(), [load]);

  async function pick(file?: File) {
    if (!file) return;
    setBusy("read");
    setMsg(null);
    const found = parseUpiQr((await readQr(file).catch(() => null)) ?? "");
    if (found) {
      setForm({ upiId: found.upiId, payeeName: found.payeeName || form?.payeeName || "MD Group" });
      setMsg({ type: "success", text: "QR code read. Check the details and tap Save." });
    } else {
      setForm((f) => f ?? { upiId: saved?.upiId ?? "", payeeName: saved?.payeeName ?? "MD Group" });
      setMsg({ type: "error", text: "Could not read a UPI QR code in this picture. Try a clearer picture, or type the UPI ID below." });
    }
    setBusy("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!isUpiId(form.upiId.trim())) return setMsg({ type: "error", text: "Enter a valid UPI ID, for example mdgroup@sbi" });
    setBusy("save");
    setMsg(null);
    try {
      await pwaAdminFetch("/api/pwa-admin/payment-qr", { method: "PUT", body: JSON.stringify(form) });
      await load();
      setForm(null);
      setMsg({ type: "success", text: "Saved. The app now shows this QR code for every payment." });
    } catch (err) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Could not save" });
    }
    setBusy("");
  }

  return (
    <section className="mb-4 rounded-3xl bg-white p-5">
      <h2 className="flex items-center gap-2 font-bold text-navy-900">
        <QrCode className="h-5 w-5 text-teal-700" /> Payment QR code
      </h2>
      <p className="mt-1 text-sm text-navy-500">Customers and workers see this QR code for every payment in the app. The amount is filled in by itself.</p>
      {msg && <Alert type={msg.type} className="mt-4">{msg.text}</Alert>}
      {!saved ? (
        !msg && (
          <div className="grid place-items-center py-10">
            <Spinner />
          </div>
        )
      ) : (
        <div className="mt-4 flex flex-col gap-5 sm:flex-row">
          <div className="mx-auto w-44 shrink-0 text-center sm:mx-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={saved.qr} alt="Current payment QR code" className="w-full rounded-2xl border border-navy-100 p-2" />
            <p className="mt-2 text-xs text-navy-500">{saved.sample ? "Sample, not a real payment QR" : "Example for ₹1. Scan it to check the name."}</p>
          </div>
          <div className="min-w-0 flex-1">
            {saved.sample ? (
              <Alert type="warning">No payment QR is set yet, so the app shows a sample. Add yours to receive money.</Alert>
            ) : (
              <>
                <p className="font-semibold text-navy-900">{saved.payeeName}</p>
                <p className="break-all text-sm text-navy-600">{saved.upiId}</p>
                <p className="mt-1 text-xs text-navy-400">
                  Changed {saved.updatedAt ? formatDate(new Date(saved.updatedAt), true) : ""} {saved.updatedBy && `by ${saved.updatedBy}`}
                </p>
              </>
            )}
            <input
              ref={picker}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void pick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" disabled={!!busy} onClick={() => picker.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                {busy === "read" ? <Spinner /> : <ImageUp className="h-4 w-4" />} Upload QR picture
              </button>
              {!form && (
                <button type="button" disabled={!!busy} onClick={() => setForm({ upiId: saved.upiId, payeeName: saved.payeeName })} className="btn-outline px-4 py-2.5 text-sm">
                  <Pencil className="h-4 w-4" /> Type UPI ID
                </button>
              )}
            </div>
            {form && (
              <form onSubmit={save} className="mt-4 space-y-3">
                <div>
                  <label className="label" htmlFor="qr-upi">UPI ID</label>
                  <input id="qr-upi" className="input" required value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} placeholder="mdgroup@sbi" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
                </div>
                <div>
                  <label className="label" htmlFor="qr-name">Name shown to the payer</label>
                  <input id="qr-name" className="input" required maxLength={60} value={form.payeeName} onChange={(e) => setForm({ ...form, payeeName: e.target.value })} placeholder="MD Group" />
                </div>
                <div className="flex gap-2">
                  <button disabled={!!busy} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                    {busy === "save" && <Spinner />} Save
                  </button>
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => {
                      setForm(null);
                      setMsg(null);
                    }}
                    className="btn-outline px-4 py-2.5 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            {saved.test && <p className="mt-4 text-xs text-navy-500">Test mode is on: the Pass button marks a payment as paid without checking the bank. Razorpay will replace it.</p>}
          </div>
        </div>
      )}
    </section>
  );
}
