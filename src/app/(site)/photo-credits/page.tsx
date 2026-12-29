import type { Metadata } from "next";
import { photoCredits } from "@/lib/photoCredits";

export const metadata: Metadata = { title: "Photo credits", robots: { index: false } };

export default function PhotoCreditsPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 pb-16 pt-28 app:pb-8 app:pt-5">
      <h1 className="text-2xl font-bold text-navy-900">Photo credits</h1>
      <p className="mt-2 text-sm text-navy-500">
        Service photos are from <a className="font-semibold text-brand-700" href="https://unsplash.com">Unsplash</a> and Wikimedia Commons. The Wikimedia Commons photos below were cropped and resized.
      </p>
      <ul className="mt-5 divide-y divide-navy-50 rounded-3xl bg-white px-4 shadow-[0_1px_3px_rgba(13,27,56,.12)]">
        {photoCredits.map((c) => (
          <li key={c.service} className="py-3 text-sm">
            <a href={c.page} className="break-words font-semibold text-navy-900 underline-offset-2 hover:underline">
              {c.title}
            </a>
            <p className="mt-0.5 break-words text-xs text-navy-500">
              {c.author} ·{" "}
              {c.licenceUrl ? (
                <a href={c.licenceUrl} className="font-semibold text-brand-700">
                  {c.licence}
                </a>
              ) : (
                c.licence
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
