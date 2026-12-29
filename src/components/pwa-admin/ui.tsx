"use client";

import { useCallback, useEffect, useState } from "react";
import { pwaAdminFetch } from "@/lib/firebase";

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold text-navy-900 md:text-2xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-navy-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export const Empty = ({ text }: { text: string }) => <p className="rounded-3xl bg-white p-12 text-center text-sm text-navy-500">{text}</p>;

export function Photos({ urls }: { urls?: string[] }) {
  if (!urls?.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {urls.map((u) => (
        <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="block h-20 w-20 overflow-hidden rounded-xl bg-navy-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={u} alt="" className="h-full w-full object-cover" loading="lazy" />
        </a>
      ))}
    </div>
  );
}

/** Loads `{ items }` from a PWA admin endpoint and sends changes to it, reloading afterwards. */
export function useItems<T>(url: string) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      setItems((await pwaAdminFetch(url)).items);
      setError("");
    } catch (e) {
      setItems((l) => l ?? []);
      setError(e instanceof Error ? e.message : "Could not load");
    }
  }, [url]);
  useEffect(() => void load(), [load]);
  const change = async (body: Record<string, unknown>) => {
    try {
      await pwaAdminFetch(url.split("?")[0], { method: "PATCH", body: JSON.stringify(body) });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    }
  };
  return { items, error, load, change };
}
