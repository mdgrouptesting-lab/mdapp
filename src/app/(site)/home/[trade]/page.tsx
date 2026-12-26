import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FindWorkers } from "@/components/app/FindWorkers";
import { WebsiteRedirect } from "@/components/app/WebsiteRedirect";
import { tradeBySlug, trades } from "@/lib/trades";

type Props = { params: Promise<{ trade: string }> };

export function generateStaticParams() {
  return trades.map((t) => ({ trade: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = tradeBySlug((await params).trade);
  return { title: t ? `Find a ${t.title}` : "Home solutions", robots: { index: false } };
}

/** Web app: workers for one trade near the customer's area. */
export default async function FindWorkersPage({ params }: Props) {
  const trade = tradeBySlug((await params).trade);
  if (!trade) notFound();
  return (
    <>
      <WebsiteRedirect to="/" />
      <div className="mx-auto hidden max-w-xl app:block">
        <FindWorkers trade={trade} />
      </div>
    </>
  );
}
