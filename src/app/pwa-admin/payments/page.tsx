"use client";

import { PaymentQrCard } from "@/components/pwa-admin/PaymentQrCard";
import { Empty, PageTitle, useItems } from "@/components/pwa-admin/ui";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import type { Payment } from "@/lib/types";
import { formatDate } from "@/lib/utils";

type Item = Omit<Payment, "createdAt"> & { createdAt?: number };

/** The QR code used for every app payment, and all payments: bookings and memberships. */
export default function AppPaymentsPage() {
  const { items, error } = useItems<Item>("/api/pwa-admin/payments");
  const total = (plan?: Payment["plan"]) => (items ?? []).filter((p) => !plan || p.plan === plan).reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  return (
    <>
      <PageTitle title="Payments" subtitle="Your payment QR code, and what people paid in the app." />
      <PaymentQrCard />
      {error && <Alert type="error" className="mb-4">{error}</Alert>}
      {!items ? (
        <Empty text="Loading…" />
      ) : !items.length ? (
        !error && <Empty text="No payments yet." />
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: "Total", value: total() },
              { label: "Worker bookings", value: total("booking") },
              { label: "Customer memberships", value: total("client") },
              { label: "Worker memberships", value: total("worker") },
            ].map((c) => (
              <div key={c.label} className="rounded-3xl bg-white p-4">
                <p className="text-xs text-navy-500">{c.label}</p>
                <p className="mt-1 text-xl font-bold text-navy-900">₹{c.value.toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>
          <ul className="divide-y divide-navy-50 rounded-3xl bg-white px-5">
            {items.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{p.name || "—"}</p>
                  <p className="truncate text-xs text-navy-500">
                    {p.plan === "booking" ? `${p.tradeTitle} by ${p.workerName}` : p.plan === "worker" ? "Worker membership" : "Customer membership"} · {p.createdAt ? formatDate(new Date(p.createdAt), true) : "—"}
                  </p>
                  <p className="truncate font-mono text-[11px] text-navy-400">{p.paymentId}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold">₹{p.amount}</p>
                  <Badge value={p.status} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
