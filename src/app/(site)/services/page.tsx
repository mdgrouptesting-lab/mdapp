import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Ruler } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { Reveal } from "@/components/site/Reveal";
import { CtaBanner } from "@/components/site/HomeSections";
import type { Service } from "@/lib/services";
import { buildingRules } from "@/lib/buildingRules";
import { SectionHeading } from "@/components/site/SectionHeading";
import { AppServices } from "@/components/app/AppServices";
import { getSiteContent } from "@/lib/content/server";
import { findService } from "@/lib/content/helpers";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  const { services: content } = await getSiteContent();
  const services = content.featured
    .map((b) => {
      const s = findService(content, b.slug);
      return s ? { ...s, title: b.title } : null;
    })
    .filter((s): s is Service => Boolean(s));
  return (
    <>
      <div className="hidden app:block">
        <AppServices />
      </div>
      <PageHeader eyebrow="Our services" title="Complete construction solutions" subtitle="Building Plan & Estimation · 3D Modeling · Construction · Interior Design & Work · Structural Design · Soil Test · Supervision · Land Surveying" />
      <section className="section app:hidden">
        <div className="container space-y-8">
          {services.map((s, i) => (
            <Reveal key={s.slug}>
              <div className={`grid items-center gap-8 overflow-hidden rounded-[2rem] border border-navy-100 bg-white p-6 shadow-card md:p-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                <div className={`blueprint-grid relative grid aspect-[16/10] place-items-center overflow-hidden rounded-3xl bg-navy-950`}>
                  <div className={`absolute h-48 w-48 rounded-full bg-gradient-to-br ${s.accent} opacity-40 blur-3xl`} />
                  <span className={`relative grid h-28 w-28 place-items-center rounded-[2rem] bg-gradient-to-br ${s.accent} text-white shadow-2xl`}>
                    <ServiceIcon name={s.icon} className="h-14 w-14" />
                  </span>
                  <span className="absolute bottom-4 left-5 font-mono text-xs text-navy-300">MD/{String(i + 1).padStart(2, "0")} — {s.title.toUpperCase()}</span>
                </div>
                <div>
                  <h2 className="text-3xl font-bold">{s.title}</h2>
                  <p className="mt-3 text-navy-600">{s.description}</p>
                  <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm font-medium">
                        <Check className="h-4 w-4 text-emerald-500" /> {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={`/services/${s.slug}`} className="btn-dark">
                      Details <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link href={`/contact?service=${encodeURIComponent(s.title)}#enquiry`} className="btn-outline">
                      Enquire now
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="section bg-navy-50/60 app:hidden" id="building-rules">
        <div className="container">
          <SectionHeading eyebrow="TBR 2022" title={<>Building rules <span className="text-brand-500">at a glance</span></>} subtitle="Key Tripura Building Rules 2022 requirements we plan around — road width, height, setbacks and NOCs." />
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {buildingRules.map((g, i) => (
              <Reveal key={g.title} delay={i * 100}>
                <div className="h-full rounded-[2rem] bg-white p-6 shadow-card md:p-8">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-navy-900 text-brand-400">
                      <Ruler className="h-5 w-5" />
                    </span>
                    <h3 className="text-xl font-bold">{g.title}</h3>
                  </div>
                  <ol className="mt-6 space-y-2.5">
                    {g.rules.map((r, j) => (
                      <li key={r} className="flex gap-3 text-sm text-navy-600">
                        <span className="w-5 shrink-0 font-mono text-xs font-bold leading-5 text-brand-600">{j + 1}.</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-navy-500">Summary for quick reference — exact requirements for your plot are confirmed by our planners during plan approval.</p>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
