"use client";

import { MapPin, Phone } from "lucide-react";
import { Empty, PageTitle, Photos, useItems } from "@/components/pwa-admin/ui";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import type { ServiceRequest, UserProfile } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const statuses = ["new", "contacted", "assigned", "in_progress", "work_submitted", "completed", "cancelled"];
type Report = Omit<ServiceRequest, "createdAt"> & { createdAt?: number };
type Worker = UserProfile & { id: string; active: boolean };

/** "Report a problem" from members inside the PWA. */
export default function ProblemsPage() {
  const { items, error, change } = useItems<Report>("/api/pwa-admin/problems");
  const { items: workers } = useItems<Worker>("/api/pwa-admin/users?role=worker");
  const eligible = (workers ?? []).filter((w) => w.active && w.verification?.status === "verified");
  return (
    <>
      <PageTitle title="Reported problems" subtitle="Reports from members in the app. Only verified workers with an active membership can be assigned." />
      {error && <Alert type="error" className="mb-4">{error}</Alert>}
      {!items ? (
        <Empty text="Loading…" />
      ) : !items.length ? (
        <Empty text="No problems reported yet." />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {items.map((r) => (
            <li key={r.id} className="rounded-3xl bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{r.problem}</p>
                  <p className="text-xs text-navy-400">{r.createdAt ? formatDate(new Date(r.createdAt), true) : "—"}</p>
                </div>
                <Badge value={r.status} />
              </div>
              <p className="mt-3 text-sm">
                <b>{r.clientName}</b>{" "}
                <a href={`tel:${r.clientPhone}`} className="inline-flex items-center gap-1 font-semibold text-teal-700">
                  <Phone className="h-3.5 w-3.5" /> {r.clientPhone}
                </a>
                {r.preferredTime && <span className="text-navy-500"> · {r.preferredTime}</span>}
              </p>
              <p className="mt-1 flex items-start gap-1.5 text-sm text-navy-500">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {r.address}
              </p>
              {r.description && <p className="mt-3 whitespace-pre-line text-sm text-navy-700">{r.description}</p>}
              <Photos urls={r.images} />
              {!!r.workerImages?.length && <p className="mt-3 text-xs font-semibold text-navy-500">Finished work</p>}
              <Photos urls={r.workerImages} />
              {r.workerNote && <p className="mt-2 text-sm text-navy-500">Worker: {r.workerNote}</p>}
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-navy-50 pt-3">
                <select className="input h-10 py-0 text-sm" value={r.status} onChange={(e) => change({ id: r.id, status: e.target.value })} aria-label="Status">
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
                <select className="input h-10 py-0 text-sm" value={r.assignedWorkerId ?? ""} onChange={(e) => change({ id: r.id, workerId: e.target.value })} aria-label="Worker">
                  <option value="">No worker</option>
                  {r.assignedWorkerId && !eligible.some((w) => w.id === r.assignedWorkerId) && <option value={r.assignedWorkerId}>{r.assignedWorkerName}</option>}
                  {eligible.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} · {w.workType}
                    </option>
                  ))}
                </select>
              </div>
              <input
                className="input mt-2 text-sm"
                defaultValue={r.adminNote ?? ""}
                placeholder="Note for the worker"
                onBlur={(e) => e.target.value !== (r.adminNote ?? "") && change({ id: r.id, adminNote: e.target.value })}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
