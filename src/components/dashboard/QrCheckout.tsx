"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, RefreshCw, X } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { authedFetch } from "@/lib/firebase";
import { Spinner } from "@/components/ui/Spinner";

type Props = {
  /** pays this finished booking; without it, the signed-in user's own membership */
  bookingId?: string;
  /** shown until the server answers with the exact payment */
  amount: number;
  description: string;
  doneLabel: string;
  onClose: () => void;
  onSuccess: () => void;
};
type Due = { amount: number; description: string; qr: string; upiId: string; payeeName: string; sample: boolean; test: boolean };

/**
 * The payment window for every payment in the app: a QR code with the amount already inside.
 * The QR code is changed in the app admin → Payments. While paymentMode is "demo" (lib/config.ts)
 * Pass / Failure buttons under it decide the result; the real Razorpay checkout replaces them later.
 */
export function QrCheckout({ bookingId, amount, description, doneLabel, onClose, onSuccess }: Props) {
  const [due, setDue] = useState<Due | null>(null);
  const [step, setStep] = useState<"scan" | "processing" | "success" | "failed">("scan");
  const [paymentId, setPaymentId] = useState("");
  const [error, setError] = useState("");
  const total = due?.amount ?? amount;

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const load = useCallback(() => {
    setError("");
    authedFetch(`/api/payment/qr${bookingId ? `?bookingId=${encodeURIComponent(bookingId)}` : ""}`)
      .then(setDue)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the QR code"));
  }, [bookingId]);
  useEffect(load, [load]);

  async function pass() {
    setError("");
    setStep("processing");
    try {
      const [res] = await Promise.all([
        authedFetch("/api/payment/demo", { method: "POST", body: JSON.stringify(bookingId ? { bookingId, amount: total } : {}) }),
        new Promise((r) => setTimeout(r, 1200)), // feel of a real payment
      ]);
      setPaymentId(String(res.paymentId || ""));
      setStep("success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
      setStep("failed");
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-navy-950/70 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Payment">
      <div className="max-h-[100dvh] w-full max-w-sm overflow-y-auto rounded-t-3xl bg-white pb-[var(--safe-bottom,0px)] shadow-2xl sm:rounded-3xl">
        <div className="bg-gradient-to-br from-navy-800 to-navy-950 px-5 pb-5 pt-4 text-white">
          <div className="flex items-center gap-3">
            <LogoMark className="h-11 w-11" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">MD Group</p>
              <p className="truncate text-xs text-navy-200">{due?.description ?? description}</p>
            </div>
            {(step === "scan" || step === "failed") && (
              <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-white/10" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-xs text-navy-300">Amount to pay</p>
              <p className="font-display text-3xl font-bold">₹{total}</p>
            </div>
            {due?.test && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-950">Test mode</span>}
          </div>
        </div>

        {step === "success" ? (
          <div className="px-6 py-8 text-center">
            <span className="mx-auto grid h-20 w-20 animate-fade-up place-items-center rounded-full bg-emerald-500 text-white shadow-lg">
              <Check className="h-10 w-10" strokeWidth={3} />
            </span>
            <h2 className="mt-5 text-xl font-bold text-navy-900">Payment successful</h2>
            <p className="mt-1 text-sm text-navy-500">₹{total} paid to MD Group</p>
            {paymentId && <p className="mt-3 font-mono text-xs text-navy-400">Payment ID: {paymentId}</p>}
            <button onClick={onSuccess} className="btn-primary mt-6 w-full py-3.5">
              {doneLabel}
            </button>
          </div>
        ) : step === "failed" ? (
          <div className="px-6 py-8 text-center">
            <span className="mx-auto grid h-20 w-20 animate-fade-up place-items-center rounded-full bg-rose-500 text-white shadow-lg">
              <X className="h-10 w-10" strokeWidth={3} />
            </span>
            <h2 className="mt-5 text-xl font-bold text-navy-900">Payment failed</h2>
            <p className="mt-1 text-sm text-navy-500">{error || `₹${total} is still to be paid.`}</p>
            <button
              onClick={() => {
                setStep("scan");
                load();
              }}
              className="btn-primary mt-6 w-full py-3.5"
            >
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
            <button onClick={onClose} className="mt-3 w-full py-2 text-sm font-semibold text-navy-500">
              Close
            </button>
          </div>
        ) : step === "processing" ? (
          <div className="grid place-items-center px-6 py-14 text-center">
            <Spinner />
            <p className="mt-4 font-semibold text-navy-900">Processing payment…</p>
            <p className="mt-1 text-sm text-navy-500">Please don&apos;t close this window</p>
          </div>
        ) : (
          <div className="p-5 text-center">
            <p className="font-semibold text-navy-900">Scan with any UPI app to pay ₹{total}</p>
            <div className="mx-auto mt-3 grid h-60 w-60 place-items-center rounded-3xl border border-navy-100 p-3">
              {due ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={due.qr} alt={`QR code to pay ₹${total}`} className="h-full w-full" />
              ) : error ? (
                <div>
                  <p className="text-sm text-rose-700">{error}</p>
                  <button onClick={load} className="btn-outline btn-sm mt-3">
                    <RefreshCw className="h-4 w-4" /> Try again
                  </button>
                </div>
              ) : (
                <Spinner />
              )}
            </div>
            {due && (
              <p className="mt-3 text-sm text-navy-500">
                {due.sample ? (
                  "Sample QR code. MD Group has not added its payment QR yet."
                ) : (
                  <>
                    Paying to <b className="text-navy-900">{due.payeeName}</b>
                    <span className="block break-all text-xs">{due.upiId}</span>
                  </>
                )}
              </p>
            )}
            {due?.test && (
              <div className="mt-4 border-t border-navy-100 pt-4">
                <p className="text-xs text-navy-500">Test mode: choose the payment result</p>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button onClick={pass} className="rounded-xl bg-emerald-600 py-3.5 font-semibold text-white active:bg-emerald-700">
                    Pass
                  </button>
                  <button onClick={() => setStep("failed")} className="rounded-xl bg-rose-600 py-3.5 font-semibold text-white active:bg-rose-700">
                    Failure
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
