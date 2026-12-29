"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Smartphone, UserMinus, UserPlus } from "lucide-react";
import { Empty, PageTitle } from "@/components/admin/AdminShell";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { authedFetch } from "@/lib/firebase";

type PwaAdmin = { id: string; name: string; email: string };
const URL = "/api/admin/pwa-admins";
const empty = { name: "", email: "", password: "" };

/** Logins for the PWA's own admin panel (/pwa-admin). */
export default function PwaAdminsPage() {
  const [items, setItems] = useState<PwaAdmin[] | null>(null);
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const fail = (e: unknown) => setMsg({ ok: false, t: e instanceof Error ? e.message : "Something went wrong" });

  const load = useCallback(async () => {
    try {
      setItems((await authedFetch(URL)).items);
    } catch (e) {
      setItems([]);
      fail(e);
    }
  }, []);
  useEffect(() => void load(), [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await authedFetch(URL, { method: "POST", body: JSON.stringify(f) });
      setMsg({ ok: true, t: `${f.email} can now log in at /pwa-admin.` });
      setF(empty);
      await load();
    } catch (err) {
      fail(err);
    }
    setBusy(false);
  }

  async function remove(a: PwaAdmin) {
    if (!confirm(`Remove the PWA admin login of ${a.name}?`)) return;
    try {
      await authedFetch(URL, { method: "DELETE", body: JSON.stringify({ id: a.id }) });
      await load();
    } catch (err) {
      fail(err);
    }
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  return (
    <div className="max-w-3xl">
      <PageTitle
        title="PWA admin logins"
        subtitle="The PWA has its own admin panel with its own logins. They do not open this panel."
        action={
          <a href="/pwa-admin" target="_blank" className="btn-outline btn-sm">
            <ExternalLink className="h-4 w-4" /> Open PWA admin
          </a>
        }
      />
      <form onSubmit={create} className="mb-4 grid gap-3 rounded-2xl bg-white p-5 shadow-card sm:grid-cols-2">
        <input className="input" required placeholder="Name" value={f.name} onChange={set("name")} />
        <input className="input" required type="email" placeholder="New email (not used by a member)" value={f.email} onChange={set("email")} autoComplete="off" />
        <input className="input" required type="password" minLength={8} placeholder="Password (8+ characters)" value={f.password} onChange={set("password")} autoComplete="new-password" />
        <button disabled={busy} className="btn-primary">
          {busy ? <Spinner /> : <UserPlus className="h-4 w-4" />} Create login
        </button>
      </form>
      {msg && <Alert type={msg.ok ? "success" : "error"} className="mb-4">{msg.t}</Alert>}
      {items === null ? (
        <Empty text="Loading…" />
      ) : items.length === 0 ? (
        <Empty text="No PWA admin yet. Create the first login above." />
      ) : (
        <ul className="divide-y divide-navy-100 overflow-hidden rounded-2xl bg-white shadow-card">
          {items.map((a) => (
            <li key={a.id} className="flex items-center gap-4 px-5 py-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-700">
                <Smartphone className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{a.name}</p>
                <p className="truncate text-sm text-navy-500">{a.email}</p>
              </div>
              <button onClick={() => remove(a)} className="btn-outline btn-sm">
                <UserMinus className="h-4 w-4" /> Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
