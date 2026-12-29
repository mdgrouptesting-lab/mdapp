"use client";

import { useCallback, useEffect, useState } from "react";
import { Clock, MapPin, Phone, RefreshCw } from "lucide-react";
import { Empty, PageTitle } from "@/components/pwa-admin/ui";
import { TradeBadge } from "@/components/trades/TradeArt";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { pwaAdminFetch } from "@/lib/firebase";
import { COMPANY_SERVICE, tradeBySlug, trades } from "@/lib/trades";
import { cn, formatDate } from "@/lib/utils";

type HomeRequest = {
  id: string;
  trade: string;
  tradeTitle: string;
  name: string;
  phone: string;
  address: string;
  problem: string;
  photos?: string[];
  when: string;
  location: { lat: number; lng: number; label: string } | null;
  status: string;
  adminNote?: string;
  assignedWorkerName?: string;
  createdAt: number | null;
};

const statuses = ["new", "contacted", "assigned", "completed", "cancelled"];

export default function HomeRequestsPage() {
  const [items, setItems] = useState<HomeRequest[] | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("all");
  const [trade, setTrade] = useState("all");

  const load = useCallback(() => {
    setError("");
    pwaAdminFetch("/api/pwa-admin/requests")
      .then((d: { items: HomeRequest[] }) => setItems(d.items))
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Could not load requests");
        setItems([]);
      });
  }, []);

  useEffect(load, [load]);

  async function update(id: string, patch: Partial<Pick<HomeRequest, "status" | "adminNote">>) {
    setItems((list) => list?.map((r) => (r.id === id ? { ...r, ...patch } : r)) ?? list);
    try {
      await pwaAdminFetch("/api/pwa-admin/requests", { method: "PATCH", body: JSON.stringify({ id, ...patch }) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
      load();
    }
  }

  const shown = (items ?? []).filter((r) => (status === "all" || r.status === status) && (trade === "all" || r.trade === trade));

  return (
    <div className="max-w-5xl">
      <PageTitle
        title="Service requests"
        subtitle="Home solutions, MD Group services and site visits requested in the app."
        action={
          <button onClick={load} className="btn-outline btn-sm">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        }
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <select className="input h-10 w-auto py-0 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>
        <select className="input h-10 w-auto py-0 text-sm" value={trade} onChange={(e) => setTrade(e.target.value)}>
          <option value="all">All services</option>
          <option value={COMPANY_SERVICE}>MD Group services</option>
          {trades.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.title}
            </option>
          ))}
        </select>
      </div>
      {error && <Alert type="error" className="mb-4">{error}</Alert>}
      {items === null ? (
        <Empty text="Loading…" />
      ) : shown.length === 0 ? (
        <Empty text="No requests yet." />
      ) : (
        <ul className="space-y-4">
          {shown.map((r) => {
            const t = tradeBySlug(r.trade);
            return (
              <li key={r.id} className={cn("card p-5", r.status === "new" && "border-brand-300")}>
                <div className="flex flex-wrap items-start gap-4">
                  {t && <TradeBadge trade={t} className="h-12 w-12" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold">{r.tradeTitle}</p>
                      <Badge value={r.status} />
                      {r.assignedWorkerName && <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Taken by {r.assignedWorkerName}</span>}
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-navy-400">
                      <Clock className="h-3.5 w-3.5" /> {r.createdAt ? formatDate(new Date(r.createdAt), true) : "—"} · wants it: {r.when}
                    </p>
                  </div>
                  <select className="input h-10 w-auto py-0 text-sm capitalize" value={r.status} onChange={(e) => update(r.id, { status: e.target.value })} aria-label="Status">
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="mt-4 whitespace-pre-line text-navy-700">{r.problem}</p>
                {r.photos && r.photos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {r.photos.map((u) => (
                      <a key={u} href={u} target="_blank" rel="noopener" className="block h-20 w-20 overflow-hidden rounded-xl bg-navy-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={u} alt="Problem photo" className="h-full w-full object-cover" loading="lazy" />
                      </a>
                    ))}
                  </div>
                )}
                <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <p>
                    <b>{r.name}</b> ·{" "}
                    <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 font-semibold text-brand-700">
                      <Phone className="h-3.5 w-3.5" /> {r.phone}
                    </a>
                  </p>
                  <p className="text-navy-600">
                    {r.address}
                    {r.location && (
                      <a href={`https://maps.google.com/?q=${r.location.lat},${r.location.lng}`} target="_blank" rel="noopener" className="ml-2 inline-flex items-center gap-1 font-semibold text-brand-700">
                        <MapPin className="h-3.5 w-3.5" /> Map
                      </a>
                    )}
                  </p>
                </div>
                <input
                  className="input mt-4 text-sm"
                  defaultValue={r.adminNote ?? ""}
                  placeholder="Admin note (e.g. assigned to Rahim, visit Tue 11am)"
                  onBlur={(e) => e.target.value !== (r.adminNote ?? "") && update(r.id, { adminNote: e.target.value })}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
