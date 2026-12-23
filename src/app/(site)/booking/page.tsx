import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { PageHeader } from "@/components/site/PageHeader";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { getSiteContent } from "@/lib/content/server";
import { findService, findSubsection, subsectionLabel } from "@/lib/content/helpers";

export const metadata: Metadata = {
  title: "Book a Service",
  description: "Tell MD Group about your project and request a service booking.",
};

type Props = { searchParams: Promise<{ service?: string }> };

export default async function BookingPage({ searchParams }: Props) {
  const { service: serviceSlug = "" } = await searchParams;
  const { services: content } = await getSiteContent();
  const selectedSubsection = serviceSlug ? findSubsection(content, serviceSlug) : undefined;
  const selectedService = serviceSlug ? findService(content, serviceSlug) : undefined;

  if (serviceSlug && !selectedService) notFound();

  const defaultService = selectedSubsection
    ? subsectionLabel(selectedSubsection.category, selectedSubsection.subsection)
    : selectedService?.title ?? "";

  return (
    <>
      <PageHeader
        eyebrow="Service booking"
        title="Let’s get your project started"
        subtitle="Share a few details and our team will contact you to discuss the next steps."
      />
      <section className="section">
        <div className="container grid items-start gap-8 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="card p-6 md:p-10">
            <div className="mb-8">
              <span className="eyebrow"><CalendarCheck className="h-3.5 w-3.5" /> Request a booking</span>
              <h2 className="mt-4 text-2xl font-bold">Your details</h2>
              <p className="mt-2 text-sm text-navy-500">Tell us how to reach you and what you need help with.</p>
            </div>
            <EnquiryForm defaultService={defaultService} lockService={Boolean(defaultService)} />
          </div>

          <aside className="rounded-3xl bg-navy-950 p-7 text-white shadow-card md:p-8">
            {selectedService ? (
              <>
                <span className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${selectedService.accent} text-white shadow-lg`}>
                  <ServiceIcon name={selectedService.icon} className="h-7 w-7" />
                </span>
                <p className="mt-7 text-xs font-semibold uppercase tracking-wider text-brand-300">
                  {selectedSubsection?.category.title ?? "Selected service"}
                </p>
                <h2 className="mt-2 text-2xl font-bold">{selectedSubsection?.subsection.title ?? selectedService.title}</h2>
                <p className="mt-3 leading-relaxed text-navy-200">{selectedService.short}</p>
              </>
            ) : (
              <>
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-glow">
                  <CalendarCheck className="h-7 w-7" />
                </span>
                <h2 className="mt-7 text-2xl font-bold">Choose a service</h2>
                <p className="mt-3 leading-relaxed text-navy-200">You can pick the right service from the form, or explore our service categories first.</p>
              </>
            )}
            <div className="mt-8 border-t border-white/10 pt-5">
              <p className="text-sm text-navy-300">Not sure what you need? Describe your project and we’ll help you find the right solution.</p>
              <a href="/services" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-300 transition hover:text-brand-200">
                Explore all services <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
