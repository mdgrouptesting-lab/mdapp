import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WebsiteRedirect } from "@/components/app/WebsiteRedirect";
import { HomeRequestForm } from "@/components/app/HomeRequestForm";
import { findSubsection } from "@/lib/content/helpers";
import { getSiteContent } from "@/lib/content/server";
import { companyTrade, tradeBySlug } from "@/lib/trades";

export const metadata: Metadata = { title: "Home service request", robots: { index: false } };

type Props = { searchParams: Promise<{ trade?: string; service?: string }> };

/** Request a worker for one home trade (?trade=) or one of MD Group's own services (?service=). */
export default async function HomeRequestPage({ searchParams }: Props) {
  const { trade: slug = "", service = "" } = await searchParams;
  const found = service ? findSubsection((await getSiteContent()).services, service) : undefined;
  const trade = found ? companyTrade(found.category, found.subsection) : tradeBySlug(slug);
  if (!trade) notFound();
  return (
    <div className="mx-auto max-w-xl pt-20 app:pt-0">
      <WebsiteRedirect to="/" />
      <HomeRequestForm trade={trade} service={found?.subsection.slug} />
    </div>
  );
}
