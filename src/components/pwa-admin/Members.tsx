"use client";

import { useState } from "react";
import { BadgeCheck, MapPin, Phone, Search } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { TradeBadge } from "@/components/trades/TradeArt";
import { pricing } from "@/lib/config";
import { tradeBySlug } from "@/lib/trades";
import type { UserProfile } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { usePwaAdmin } from "./PwaAdminShell";
import { Empty, PageTitle, Photos, useItems } from "./ui";

type Member = Omit<UserProfile, "createdAt"> & { id: string; active: boolean; createdAt?: number };

/** Workers (with verification) or customers of the app. */
export function Members({ role }: { role: "worker" | "client" }) {
  const { items, error, change } = useItems<Member>(`/api/pwa-admin/users?role=${role}`);
  const { me } = usePwaAdmin();
  const [q, setQ] = useState("");
  const worker = role === "worker";
  const shown = (items ?? []).filter((u) => `${u.name} ${u.phone} ${u.email} ${u.city ?? ""} ${u.workType ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));

  const verify = (u: Member, ok: boolean) => {
    const note = ok ? "" : prompt("Reason (the worker sees this)");
    if (note !== null) void change({ id: u.id, action: ok ? "verify" : "reject", note });
  };
  const membership = (u: Member) =>
    confirm(u.active ? `Stop the membership of ${u.name}?` : `Mark ₹${pricing[role].amount} as received from ${u.name} and activate the membership?`) &&
    void change({ id: u.id, action: u.active ? "deactivate" : "activate" });

  return (
    <>
      <PageTitle title={worker ? "Workers" : "Customers"} subtitle={worker ? "Workers who registered in the app. Check their documents, verify them and manage the membership." : "People who registered in the app to get help at home."} />
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
        <input className="input pl-10" placeholder="Search name, phone, town or work…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {error && <Alert type="error" className="mb-4">{error}</Alert>}
      {!items ? (
        <Empty text="Loading…" />
      ) : !shown.length ? (
        <Empty text="Nobody found." />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {shown.map((u) => {
            const status = u.verification?.status ?? "not_submitted";
            return (
              <li key={u.id} className="rounded-3xl bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-bold">
                      {u.name} {status === "verified" && <BadgeCheck className="h-4 w-4 text-emerald-500" />}
                    </p>
                    <p className="truncate text-xs text-navy-400">
                      {u.email} · joined {u.createdAt ? formatDate(new Date(u.createdAt)) : "—"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge value={u.active ? "active" : "inactive"} />
                    {worker && <Badge value={status} />}
                  </div>
                </div>
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-navy-600">
                  <a href={`tel:${u.phone}`} className="inline-flex items-center gap-1 font-semibold text-teal-700">
                    <Phone className="h-3.5 w-3.5" /> {u.phone}
                  </a>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {u.workArea ? `${u.workArea.label} · ${u.workArea.radiusKm} km` : [u.address, u.city].filter(Boolean).join(", ") || "—"}
                  </span>
                  {worker && u.experience && <span>{u.experience}</span>}
                </p>
                {worker && !!u.skills?.length && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {u.skills.map((s) => {
                      const t = tradeBySlug(s);
                      return (
                        t && (
                          <span key={s} className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 py-0.5 pl-0.5 pr-2.5 text-[11px] font-semibold">
                            <TradeBadge trade={t} className="h-5 w-5" /> {t.title}
                          </span>
                        )
                      );
                    })}
                  </div>
                )}
                {worker && <Photos urls={[u.verification?.idProofUrl, ...(u.verification?.workPhotos ?? [])].filter((x): x is string => Boolean(x))} />}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-navy-50 pt-3">
                  {worker && status !== "verified" && (
                    <button onClick={() => verify(u, true)} className="btn btn-sm bg-emerald-600 text-white">
                      Verify
                    </button>
                  )}
                  {worker && status !== "rejected" && (
                    <button onClick={() => verify(u, false)} className="btn-outline btn-sm text-rose-600">
                      Reject
                    </button>
                  )}
                  <button onClick={() => membership(u)} className="btn-outline btn-sm">
                    {u.active ? "Stop membership" : "Activate (cash)"}
                  </button>
                  {me.main && (
                    <button
                      onClick={() => confirm(`Move ${u.name} to the Website admin? The account and its payments will no longer show here.`) && void change({ id: u.id, action: "move" })}
                      className="btn-outline btn-sm"
                    >
                      Move to Website
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
