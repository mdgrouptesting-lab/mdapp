"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BellRing, Briefcase, LockKeyhole, LogOut, MapPinned, Phone, UserRound } from "lucide-react";
import { useBookingTeaser } from "@/components/bookings/HomeBookings";
import { useIsAppMode } from "@/lib/appMode";
import { useAuth } from "@/components/auth/AuthProvider";
import { useSiteInfo } from "@/components/content/SiteContentProvider";
import { pricing } from "@/lib/config";
import { PayButton } from "./PayButton";
import { Alert } from "@/components/ui/Alert";

/** Shown over the worker dashboard until the ₹50 membership is paid. */
export function WorkerPayGate({ onPayOpen, onPayClose }: { onPayOpen?: () => void; onPayClose?: () => void } = {}) {
  const router = useRouter();
  const { logout } = useAuth();
  const info = useSiteInfo();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const plan = pricing.worker;
  const app = useIsAppMode();
  const waiting = useBookingTeaser();

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-navy-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="pay-gate-title">
      <div className="w-full max-w-md overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]">
        <div className="relative overflow-hidden bg-gradient-to-br from-brand-400 to-brand-600 px-6 pb-8 pt-7 text-white">
          <span aria-hidden="true" className="absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,.9)_1px,transparent_1.2px)] [background-size:12px_12px]" />
          <span aria-hidden="true" className="absolute -right-10 -top-10 h-36 w-36 rounded-full border-[14px] border-white/15" />
          <span className="relative grid h-16 w-16 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/40">
            <LockKeyhole className="h-8 w-8" />
          </span>
          <h2 id="pay-gate-title" className="relative mt-4 text-2xl font-bold">Unlock your dashboard</h2>
          <p className="relative mt-1 text-white/90">
            Pay <b>₹{plan.amount}</b> to see jobs and more information.
          </p>
        </div>
        <div className="space-y-5 p-6">
          {app && waiting.length > 0 && (
            <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4">
              <p className="font-bold text-navy-900">
                {waiting.length === 1 ? "1 customer is" : `${waiting.length} customers are`} trying to reach you
              </p>
              <ul className="mt-2 space-y-1.5">
                {waiting.slice(0, 3).map((b) => (
                  <li key={b.id} className="flex items-center gap-2 text-sm text-navy-700">
                    <UserRound className="h-4 w-4 shrink-0 text-brand-500" />
                    <span>
                      <b>{b.customerName}</b>
                      {b.area?.label ? ` from ${b.area.label}` : ""} wants a {b.tradeTitle.toLowerCase()}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-navy-500">Pay to see their phone, address, photos and reply.</p>
            </div>
          )}
          <ul className="space-y-3 text-sm text-navy-700">
            <li className="flex items-center gap-3">
              <Briefcase className="h-5 w-5 shrink-0 text-brand-500" /> Get jobs from MD Group in your skills
            </li>
            <li className="flex items-center gap-3">
              <MapPinned className="h-5 w-5 shrink-0 text-brand-500" /> Work near you, inside your chosen area
            </li>
            <li className="flex items-center gap-3">
              <BellRing className="h-5 w-5 shrink-0 text-brand-500" /> Customer details & job updates
            </li>
          </ul>
          <PayButton label={`Pay ₹${plan.amount}`} className="w-full py-4 text-base" onDone={(ok, text) => setMsg({ ok, text })} onOpen={onPayOpen} onClose={onPayClose} />
          <p className="-mt-2 text-center text-xs text-navy-400">{plan.label} · {plan.period} · secure payment by Razorpay</p>
          {msg && <Alert type={msg.ok ? "success" : "error"}>{msg.text}</Alert>}
          <div className="flex items-center justify-between border-t border-navy-100 pt-4 text-sm">
            {info.phoneHref ? (
              <a href={info.phoneHref} className="inline-flex items-center gap-1.5 font-semibold text-navy-700">
                <Phone className="h-4 w-4" /> Need help?
              </a>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace("/");
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-navy-500"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
