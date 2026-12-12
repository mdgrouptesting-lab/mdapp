import type { Metadata } from "next";
import Image from "next/image";
import { BadgeCheck, Building2, CheckCircle2, Eye, FileDown, HardHat, MapPin, Target } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { CtaBanner, ProcessSection, StatsBand, WhyUs } from "@/components/site/HomeSections";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { materials, mission, projects, siteConfig, vision } from "@/lib/config";
import { team } from "@/lib/team";

export const metadata: Metadata = {
  title: "About Us",
  description: "MD Group of Planning & Construction — Grade-1 Building Planner approved by Agartala Municipal Corporation. Our team, vision, mission and projects.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About MD Group"
        title="Tripura's best construction & interior company"
        subtitle="MD Group of Planning & Construction — Grade-1 Building Planner approved by Agartala Municipal Corporation & Sonamura Nagar Panchayat."
      />
      <StatsBand />

      {/* ---------- about us + company profile ---------- */}
      <section className="section">
        <div className="container grid items-start gap-12 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <SectionHeading center={false} eyebrow="About us" title={<>Building world-class infrastructure in <span className="text-brand-500">Tripura</span></>} />
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-navy-600">
              <p>
                We, the MD Group of Planning &amp; Construction, are a Grade-1 Building Planner approved by Agartala Municipal Corporation &amp; Sonamura Nagar Panchayat, having licence number{" "}
                <b className="text-navy-900">{siteConfig.licence}</b>.
              </p>
              <p>
                Maintaining our legacy of innovation in engineering and construction, we continue to add new milestones with every passing year, building world-class infrastructure and creating new opportunities for everyone.
              </p>
              <p>
                MD Group has a long-standing commitment to creating responsible infrastructure. Sustainability is an integral part of our approach to business and work practices.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-navy-50 p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-navy-900">
                  <Building2 className="h-4 w-4 text-brand-500" /> Corporate office
                </p>
                <p className="mt-1 text-sm text-navy-600">{siteConfig.address}</p>
              </div>
              <div className="rounded-2xl bg-navy-50 p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-navy-900">
                  <MapPin className="h-4 w-4 text-brand-500" /> Branch office
                </p>
                <p className="mt-1 text-sm text-navy-600">{siteConfig.branchAddress}</p>
              </div>
            </div>
            <a href={siteConfig.brochure} target="_blank" rel="noopener" className="btn-dark mt-8">
              <FileDown className="h-4 w-4" /> Download our brochure (PDF)
            </a>
          </Reveal>
          <Reveal delay={150}>
            <figure className="overflow-hidden rounded-[2rem] border border-navy-100 bg-white shadow-card">
              <Image
                src="/brand/company-profile.jpg"
                alt="MD Group company profile — founding members & working team, our services and about us"
                width={1131}
                height={1600}
                sizes="(min-width: 1024px) 560px, 100vw"
                className="h-auto w-full"
              />
              <figcaption className="border-t border-navy-100 px-5 py-3 text-sm text-navy-500">MD Group company profile</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ---------- vision & mission ---------- */}
      <section className="section relative overflow-hidden bg-navy-950 text-white">
        <div className="blueprint-grid absolute inset-0 opacity-40" />
        <div className="container relative grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <div className="h-full rounded-[2rem] bg-gradient-to-br from-brand-400 to-brand-600 p-8 shadow-glow md:p-10">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/20">
                <Eye className="h-7 w-7" />
              </span>
              <h2 className="mt-6 text-3xl font-bold">Our vision</h2>
              <p className="mt-4 text-lg leading-relaxed text-white/90">{vision}</p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-[2rem] border border-white/10 bg-white/[.04] p-8 backdrop-blur md:p-10">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-brand-300">
                <Target className="h-7 w-7" />
              </span>
              <h2 className="mt-6 text-3xl font-bold">Our mission</h2>
              <ul className="mt-6 space-y-3">
                {mission.map((m) => (
                  <li key={m} className="flex gap-3 text-navy-100">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- team ---------- */}
      <section id="team" className="section scroll-mt-20">
        <div className="container">
          <SectionHeading eyebrow="Our team" title={<>Founding members &amp; <span className="text-brand-500">working team</span></>} subtitle="The architects, engineers and managers behind every MD Group project." />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {team.map((m, i) => (
              <Reveal key={m.slug} delay={i * 80}>
                <article className="group h-full overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-card transition hover:-translate-y-1">
                  <div className="relative aspect-[3/4] overflow-hidden bg-navy-100">
                    <Image src={m.photo} alt={`${m.name}, ${m.role}`} fill sizes="(min-width: 1024px) 240px, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-600">{m.role}</p>
                    <h3 className="mt-1 text-lg font-bold leading-snug">{m.name}</h3>
                    <p className="mt-2 text-sm text-navy-500">{m.bio}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- projects ---------- */}
      <section id="projects" className="section scroll-mt-20 bg-navy-50/60">
        <div className="container">
          <SectionHeading eyebrow="Our projects" title={<>Buildings we have <span className="text-brand-500">delivered</span></>} subtitle="Building construction — G, G+1, G+2, G+3 and B+G+3 — across Agartala, Tripura (West)." />
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {[
              { title: "Completed projects", data: projects.completed, tone: "bg-emerald-100 text-emerald-700" },
              { title: "Ongoing projects", data: projects.ongoing, tone: "bg-brand-100 text-brand-700" },
            ].map(({ title, data, tone }) => (
              <Reveal key={title}>
                <div className="h-full rounded-[2rem] bg-white p-6 shadow-card md:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-2xl font-bold">{title}</h3>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${tone}`}>{data.period}</span>
                  </div>
                  <ul className="mt-6 divide-y divide-navy-100">
                    {data.items.map((p) => (
                      <li key={p.client} className="flex items-center gap-4 py-3">
                        <span className="grid h-11 w-14 shrink-0 place-items-center rounded-xl bg-navy-900 font-mono text-xs font-bold text-brand-300">{p.floors}</span>
                        <span className="min-w-0">
                          <span className="block font-semibold text-navy-900">{p.client}</span>
                          <span className="block text-sm text-navy-500">{p.place}, Tripura (W)</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- materials ---------- */}
      <section id="materials" className="section scroll-mt-20">
        <div className="container">
          <SectionHeading eyebrow="Construction materials" title={<>Only branded, <span className="text-brand-500">quality materials</span></>} subtitle="What goes into every MD Group building." />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {materials.map((m, i) => (
              <Reveal key={m.item} delay={(i % 4) * 60}>
                <div className="flex h-full items-start gap-4 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-brand-400">
                    {m.item === "Workforce" ? <HardHat className="h-5 w-5" /> : <BadgeCheck className="h-5 w-5" />}
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-navy-400">{m.item}</p>
                    <p className="mt-1 font-semibold text-navy-900">{m.spec}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ProcessSection />
      <WhyUs />
      <div className="pt-20 md:pt-28" />
      <CtaBanner />
    </>
  );
}
