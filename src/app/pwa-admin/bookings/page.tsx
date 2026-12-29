"use client";

import { useState } from "react";
import { MapPin, Phone } from "lucide-react";
import { Empty, PageTitle, Photos, useItems } from "@/components/pwa-admin/ui";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import type { Booking } from "@/lib/trades";
import { formatDate } from "@/lib/utils";

const statuses = ["pending", "accepted", "declined", "completed", "cancelled"];

export default function BookingsPage() {
  const { items, error, change } = useItems<Booking>("/api/pwa-admin/bookings");
  const [status, setStatus] = useState("all");
  const shown = (items ?? []).filter((b) => status === "all" || b.status === status);
  return (
    <>
      <PageTitle
        title="Bookings"
        subtitle="Customers who booked a worker, and jobs workers took themselves."
        action={
          <select className="input h-10 w-auto py-0 text-sm capitalize" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        }
      />
      {error && <Alert type="error" className="mb-4">{error}</Alert>}
      {!items ? (
        <Empty text="Loading…" />
      ) : !shown.length ? (
        <Empty text="No bookings here yet." />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {shown.map((b) => (
            <li key={b.id} className="rounded-3xl bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{b.tradeTitle}</p>
                  <p className="text-xs text-navy-400">{b.createdAt ? formatDate(new Date(b.createdAt), true) : "—"}</p>
                </div>
                <Badge value={b.status} />
              </div>
              <p className="mt-3 text-sm">
                <b>{b.customerName}</b>{" "}
                <a href={`tel:${b.customerPhone}`} className="inline-flex items-center gap-1 font-semibold text-teal-700">
                  <Phone className="h-3.5 w-3.5" /> {b.customerPhone}
                </a>{" "}
                → <b>{b.workerName}</b>
              </p>
              <p className="mt-1 flex items-start gap-1.5 text-sm text-navy-500">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {[b.address, b.area?.label].filter(Boolean).join(" · ")}
              </p>
              <p className="mt-3 whitespace-pre-line text-sm text-navy-700">{b.problem}</p>
              <p className="mt-2 text-sm font-semibold text-navy-900">
                {b.amount ? `₹${b.amount}` : "Amount not set"}
                {b.paid ? <span className="text-emerald-700"> · Paid in the app{b.paymentTest && " (test)"}</span> : b.status === "completed" && <span className="text-amber-700"> · Not paid yet</span>}
              </p>
              {b.suggestions && <p className="mt-1 text-sm text-navy-500">Notes: {b.suggestions}</p>}
              {b.workerNote && <p className="mt-1 text-sm text-navy-500">Worker: {b.workerNote}</p>}
              <Photos urls={b.photos} />
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-navy-50 pt-3">
                <p className="text-xs text-navy-500">{[b.preferredDate, b.timeSlot].filter(Boolean).join(" · ")}</p>
                <select className="input h-9 w-auto py-0 text-sm capitalize" value={b.status} onChange={(e) => change({ id: b.id, status: e.target.value })} aria-label="Status">
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
