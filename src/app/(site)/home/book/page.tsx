import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BookWorkerForm } from "@/components/app/BookWorkerForm";
import { WebsiteRedirect } from "@/components/app/WebsiteRedirect";
import { isValidPoint, tradeBySlug } from "@/lib/trades";

export const metadata: Metadata = { title: "Book a worker", robots: { index: false } };

type Props = { searchParams: Promise<{ worker?: string; trade?: string; lat?: string; lng?: string; area?: string }> };

/** Web app: booking request to one worker. */
export default async function BookWorkerPage({ searchParams }: Props) {
  const sp = await searchParams;
  const trade = tradeBySlug(sp.trade || "");
  if (!trade || !sp.worker) notFound();
  const lat = Number(sp.lat);
  const lng = Number(sp.lng);
  const area = isValidPoint(lat, lng) ? { lat, lng, label: (sp.area || "Selected area").slice(0, 80) } : null;
  return (
    <>
      <WebsiteRedirect to="/" />
      <div className="mx-auto hidden max-w-xl app:block">
        <Suspense>
          <BookWorkerForm trade={trade} workerId={sp.worker} area={area} />
        </Suspense>
      </div>
    </>
  );
}
