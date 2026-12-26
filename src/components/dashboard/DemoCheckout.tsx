"use client";

import { useEffect, useState } from "react";
import { Building2, Check, ChevronRight, CreditCard, Lock, ShieldCheck, Smartphone, Wallet, X } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { authedFetch } from "@/lib/firebase";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

type Props = {
  amount: number;
  description: string;
  name?: string;
  contact?: string;
  onClose: () => void;
  onSuccess: (paymentId: string) => void;
};

const methods = [
  { key: "upi", label: "UPI", hint: "Google Pay, PhonePe, Paytm & more", Icon: Smartphone },
  { key: "card", label: "Card", hint: "Visa, Mastercard, RuPay", Icon: CreditCard },
  { key: "netbanking", label: "Netbanking", hint: "All Indian banks", Icon: Building2 },
  { key: "wallet", label: "Wallet", hint: "Paytm, Mobikwik & more", Icon: Wallet },
] as const;

/**
 * TEMPORARY test checkout (paymentMode "demo" in lib/config.ts).
 * Looks like a payment window, charges nothing, and activates the membership on the server.
 * Replace with the real Razorpay checkout when it is integrated.
 */
export function DemoCheckout({ amount, description, name, contact, onClose, onSuccess }: Props) {
  const [method, setMethod] = useState<(typeof methods)[number]["key"]>("upi");
  const [upi, setUpi] = useState("");
  const [step, setStep] = useState<"choose" | "processing" | "success">("choose");
  const [paymentId, setPaymentId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  async function pay() {
    setError("");
    setStep("processing");
    try {
      const [res] = await Promise.all([
        authedFetch("/api/payment/demo", { method: "POST", body: "{}" }),
        new Promise((r) => setTimeout(r, 1600)), // feel of a real payment
      ]);
      setPaymentId(String(res.paymentId || ""));
      setStep("success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
      setStep("choose");
    }
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-navy-950/70 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Payment">
      <div className="w-full max-w-sm overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* header */}
        <div className="relative bg-gradient-to-br from-navy-800 to-navy-950 px-5 pb-5 pt-4 text-white">
          <div className="flex items-center gap-3">
            <LogoMark className="h-11 w-11" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">MD Group</p>
              <p className="truncate text-xs text-navy-200">{description}</p>
            </div>
            {step !== "processing" && step !== "success" && (
              <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full bg-white/10" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-xs text-navy-300">Amount to pay</p>
              <p className="font-display text-3xl font-bold">₹{amount}.00</p>
            </div>
            {(name || contact) && (
              <p className="max-w-[45%] truncate text-right text-xs text-navy-300">
                {name}
                {contact && <span className="block">{contact}</span>}
              </p>
            )}
          </div>
          <span className="absolute right-4 top-[4.2rem] rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-950">Test mode</span>
        </div>

        {step === "success" ? (
          <div className="px-6 py-8 text-center">
            <span className="mx-auto grid h-20 w-20 animate-fade-up place-items-center rounded-full bg-emerald-500 text-white shadow-lg">
              <Check className="h-10 w-10" strokeWidth={3} />
            </span>
            <h2 className="mt-5 text-xl font-bold text-navy-900">Payment successful</h2>
            <p className="mt-1 text-sm text-navy-500">₹{amount} paid to MD Group</p>
            {paymentId && <p className="mt-3 font-mono text-xs text-navy-400">Payment ID: {paymentId}</p>}
            <button onClick={() => onSuccess(paymentId)} className="btn-primary mt-6 w-full py-3.5">
              Continue to dashboard
            </button>
          </div>
        ) : step === "processing" ? (
          <div className="grid place-items-center px-6 py-14 text-center">
            <Spinner />
            <p className="mt-4 font-semibold text-navy-900">Processing payment…</p>
            <p className="mt-1 text-sm text-navy-500">Please don&apos;t close this window</p>
          </div>
        ) : (
          <div className="p-4">
            <p className="px-1 pb-2 text-xs font-bold uppercase tracking-wider text-navy-400">Payment options</p>
            <ul className="space-y-2">
              {methods.map(({ key, label, hint, Icon }) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => setMethod(key)}
                    className={cn("flex w-full items-center gap-3 rounded-2xl border-2 px-3 py-3 text-left transition", method === key ? "border-brand-500 bg-brand-50" : "border-navy-100")}
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-50 text-navy-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-navy-900">{label}</span>
                      <span className="block truncate text-xs text-navy-500">{hint}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-navy-300" />
                  </button>
                </li>
              ))}
            </ul>
            {method === "upi" && (
              <input className="input mt-3 text-sm" value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="UPI ID (e.g. name@upi) — optional in test mode" />
            )}
            {error && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
            <button onClick={pay} className="btn-primary mt-4 w-full py-3.5 text-base">
              <Lock className="h-4 w-4" /> Pay ₹{amount}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-navy-400">
              <ShieldCheck className="h-3.5 w-3.5" /> Test payment — no money is charged
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
