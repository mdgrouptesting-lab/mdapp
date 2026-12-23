import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeRequestForm } from "@/components/app/HomeRequestForm";
import { tradeBySlug } from "@/lib/trades";

export const metadata: Metadata = { title: "Home service request", robots: { index: false } };

type Props = { searchParams: Promise<{ trade?: string }> };

/** Request a worker for one home-service trade (opened from the Home Solutions screen). */
export default async function HomeRequestPage({ searchParams }: Props) {
  const { trade: slug = "" } = await searchParams;
  const trade = tradeBySlug(slug);
  if (!trade) notFound();
  return (
    <div className="mx-auto max-w-xl pt-20 app:pt-0">
      <HomeRequestForm trade={trade} />
    </div>
  );
}
