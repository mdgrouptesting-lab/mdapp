"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Plus, Trash2 } from "lucide-react";
import { uploadImage } from "@/lib/firebase";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

export function Field({ label, hint, value, onChange, type = "text", placeholder }: { label: string; hint?: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="mt-1 block text-xs text-navy-400">{hint}</span>}
    </label>
  );
}

export function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" type="number" value={Number.isFinite(value) ? value : 0} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Area({ label, hint, value, onChange, rows = 3 }: { label: string; hint?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <textarea className="input resize-y" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="mt-1 block text-xs text-navy-400">{hint}</span>}
    </label>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function MoveButtons({ index, count, onMove, onRemove, removeLabel }: { index: number; count: number; onMove: (from: number, to: number) => void; onRemove: () => void; removeLabel: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1">
      <button type="button" disabled={index === 0} onClick={() => onMove(index, index - 1)} className="grid h-8 w-8 place-items-center rounded-lg text-navy-500 hover:bg-navy-100 disabled:opacity-30" aria-label="Move up">
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" disabled={index === count - 1} onClick={() => onMove(index, index + 1)} className="grid h-8 w-8 place-items-center rounded-lg text-navy-500 hover:bg-navy-100 disabled:opacity-30" aria-label="Move down">
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" onClick={onRemove} className="grid h-8 w-8 place-items-center rounded-lg text-rose-500 hover:bg-rose-50" aria-label={removeLabel}>
        <Trash2 className="h-4 w-4" />
      </button>
    </span>
  );
}

export function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** A list of short texts (one line each, or a textarea per item with `multiline`). */
export function StringList({ label, hint, items, onChange, addLabel = "Add line", multiline = false }: { label: string; hint?: string; items: string[]; onChange: (v: string[]) => void; addLabel?: string; multiline?: boolean }) {
  return (
    <div>
      <span className="label">{label}</span>
      {hint && <p className="-mt-1 mb-2 text-xs text-navy-400">{hint}</p>}
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2">
            {multiline ? (
              <textarea className="input resize-y" rows={3} value={item} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
            ) : (
              <input className="input" value={item} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
            )}
            <MoveButtons index={i} count={items.length} onMove={(a, b) => onChange(move(items, a, b))} onRemove={() => onChange(items.filter((_, j) => j !== i))} removeLabel="Remove line" />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...items, ""])} className="btn-outline btn-sm mt-2">
        <Plus className="h-4 w-4" /> {addLabel}
      </button>
    </div>
  );
}

/** Repeatable cards (team members, services, projects…), each collapsible. */
export function ItemList<T>({
  items,
  onChange,
  title,
  newItem,
  addLabel,
  render,
  defaultOpen = false,
}: {
  items: T[];
  onChange: (v: T[]) => void;
  title: (item: T, index: number) => string;
  newItem: () => T;
  addLabel: string;
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen ? items.map((_, i) => i) : []));
  const toggle = (i: number) => setOpen((s) => {
    const n = new Set(s);
    if (n.has(i)) n.delete(i);
    else n.add(i);
    return n;
  });

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const isOpen = open.has(i);
        return (
          <div key={i} className="rounded-2xl border border-navy-100 bg-white">
            <div className="flex items-center gap-2 px-3 py-2">
              <button type="button" onClick={() => toggle(i)} className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left">
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-navy-400 transition", isOpen && "rotate-180")} />
                <span className="w-6 shrink-0 font-mono text-xs font-bold text-navy-400">{String(i + 1).padStart(2, "0")}</span>
                <span className="truncate font-semibold">{title(item, i) || <span className="text-navy-400">(untitled)</span>}</span>
              </button>
              <MoveButtons
                index={i}
                count={items.length}
                onMove={(a, b) => {
                  onChange(move(items, a, b));
                  setOpen(new Set());
                }}
                onRemove={() => {
                  if (!confirm(`Remove "${title(item, i) || "this item"}"?`)) return;
                  onChange(items.filter((_, j) => j !== i));
                  setOpen(new Set());
                }}
                removeLabel="Remove"
              />
            </div>
            {isOpen && <div className="space-y-4 border-t border-navy-100 p-4">{render(item, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))), i)}</div>}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => {
          onChange([...items, newItem()]);
          setOpen((s) => new Set(s).add(items.length));
        }}
        className="btn-outline btn-sm"
      >
        <Plus className="h-4 w-4" /> {addLabel}
      </button>
    </div>
  );
}

/** Image picker: upload a photo (stored in Firebase Storage) or paste a link. */
export function ImageInput({ label, value, onChange, aspect = "aspect-[3/4]" }: { label: string; value: string; onChange: (v: string) => void; aspect?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(file?: File) {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      // the "blog" folder is the one admins are allowed to upload to in storage.rules
      onChange(await uploadImage(file, "blog"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    }
    setBusy(false);
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-start gap-4">
        <div className={cn("relative w-28 shrink-0 overflow-hidden rounded-xl border border-navy-100 bg-navy-50", aspect)}>
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-xs text-navy-400">No image</span>}
          {busy && (
            <span className="absolute inset-0 grid place-items-center bg-white/70">
              <Spinner />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <label className="btn-outline btn-sm cursor-pointer">
            <ImagePlus className="h-4 w-4" /> {value ? "Replace photo" : "Upload photo"}
            <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(e) => onFile(e.target.files?.[0] ?? undefined)} />
          </label>
          <input className="input text-xs" value={value} placeholder="…or paste an image link" onChange={(e) => onChange(e.target.value)} />
          <p className="text-xs text-navy-400">JPG or PNG, under 5 MB.</p>
          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export function Group({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-4 p-5 md:p-6">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {subtitle && <p className="text-sm text-navy-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
