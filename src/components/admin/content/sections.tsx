"use client";

import type { Service, ServiceCategory, ServiceSubsection } from "@/lib/services";
import type { TeamMember } from "@/lib/team";
import { allServicesOf, serviceAccents, serviceIcons } from "@/lib/content/helpers";
import type { AboutContent, HomeContent, Project, ServicesContent, SiteSettings } from "@/lib/content/types";
import { Area, Field, Group, ImageInput, ItemList, NumberField, Select, StringList } from "./fields";

type Editor<T> = { value: T; onChange: (v: T) => void };

/* ------------------------------------------------------------- settings */

export function SettingsEditor({ value: v, onChange }: Editor<SiteSettings>) {
  const set = <K extends keyof SiteSettings>(k: K) => (x: SiteSettings[K]) => onChange({ ...v, [k]: x });
  const social = (k: keyof SiteSettings["social"]) => (x: string) => onChange({ ...v, social: { ...v.social, [k]: x } });
  return (
    <div className="space-y-6">
      <Group title="Phone & WhatsApp" subtitle="Shown in the header, footer, call buttons, contact page and app.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Main phone" value={v.phone} onChange={set("phone")} placeholder="+91 96129 09791" />
          <Field label="Second phone" value={v.phone2} onChange={set("phone2")} hint="Leave blank to hide" />
          <Field label="WhatsApp number or link" value={v.whatsapp} onChange={set("whatsapp")} hint="e.g. 9612909791 or https://wa.me/919612909791" />
          <Field label="Email" type="email" value={v.email} onChange={set("email")} />
        </div>
      </Group>
      <Group title="Offices & hours">
        <Area label="Corporate office address" value={v.address} onChange={set("address")} rows={2} />
        <Area label="Branch office address" value={v.branchAddress} onChange={set("branchAddress")} rows={2} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Working hours" value={v.hours} onChange={set("hours")} />
          <Field label="Website" value={v.website} onChange={set("website")} hint="Without https://, e.g. www.mdgpc.in" />
        </div>
        <Field label="Google Maps embed link" value={v.mapEmbedUrl} onChange={set("mapEmbedUrl")} hint="Map shown on the contact page" />
      </Group>
      <Group title="Company details">
        <Area label="Short description" value={v.description} onChange={set("description")} hint="Footer text and search-engine description" rows={3} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Licence number" value={v.licence} onChange={set("licence")} />
          <Field label="Approval line" value={v.approval} onChange={set("approval")} />
        </div>
      </Group>
      <Group title="Social media links" subtitle="Use # to hide the link target.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Facebook" value={v.social.facebook} onChange={social("facebook")} />
          <Field label="Instagram" value={v.social.instagram} onChange={social("instagram")} />
          <Field label="YouTube" value={v.social.youtube} onChange={social("youtube")} />
          <Field label="LinkedIn" value={v.social.linkedin} onChange={social("linkedin")} />
        </div>
      </Group>
      <Group title="Numbers band" subtitle="The counters on the home and about pages, e.g. “G+10 — Building plans approved by AMC”.">
        <ItemList
          items={v.stats}
          onChange={set("stats")}
          title={(s) => `${s.prefix}${s.value}${s.suffix} — ${s.label}`}
          newItem={() => ({ prefix: "", value: 0, suffix: "", label: "" })}
          addLabel="Add number"
          render={(s, up) => (
            <div className="grid gap-4 sm:grid-cols-4">
              <Field label="Before number" value={s.prefix} onChange={(x) => up({ prefix: x })} placeholder="G+" />
              <NumberField label="Number" value={s.value} onChange={(x) => up({ value: x })} />
              <Field label="After number" value={s.suffix} onChange={(x) => up({ suffix: x })} placeholder="+" />
              <Field label="Label" value={s.label} onChange={(x) => up({ label: x })} />
            </div>
          )}
        />
      </Group>
    </div>
  );
}

/* ----------------------------------------------------------------- home */

export function HomeEditor({ value: v, onChange }: Editor<HomeContent>) {
  const set = <K extends keyof HomeContent>(k: K) => (x: HomeContent[K]) => onChange({ ...v, [k]: x });
  return (
    <div className="space-y-6">
      <Group title="Top banner (hero)" subtitle="The first thing visitors see on the home page.">
        <Field label="Small badge text" value={v.badge} onChange={set("badge")} hint="Next to the orange “Grade-1” label" />
        <Field label="Tagline / headline" value={v.headline} onChange={set("headline")} hint="Followed by the rotating word below, e.g. “We Build Strong … Homes”" />
        <StringList label="Rotating words" items={v.rotatingWords} onChange={set("rotatingWords")} addLabel="Add word" />
        <Area label="Intro paragraph" value={v.intro} onChange={set("intro")} rows={3} />
        <StringList label="Highlights (with tick marks)" items={v.highlights} onChange={set("highlights")} addLabel="Add highlight" />
      </Group>
      <Group title="About section on the home page">
        <Field label="Title" value={v.aboutTitle} onChange={set("aboutTitle")} hint="The last two words are shown in orange" />
        <Area label="Text" value={v.aboutText} onChange={set("aboutText")} rows={6} />
      </Group>
    </div>
  );
}

/* ---------------------------------------------------------------- about */

function ProjectsEditor({ label, value, onChange }: { label: string; value: AboutContent["completed"]; onChange: (v: AboutContent["completed"]) => void }) {
  return (
    <Group title={label}>
      <Field label="Period" value={value.period} onChange={(period) => onChange({ ...value, period })} placeholder="2021 – 2022" />
      <ItemList<Project>
        items={value.items}
        onChange={(items) => onChange({ ...value, items })}
        title={(p) => [p.client, p.floors, p.place].filter(Boolean).join(" · ")}
        newItem={() => ({ client: "", floors: "", place: "" })}
        addLabel="Add project"
        render={(p, up) => (
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Client" value={p.client} onChange={(client) => up({ client })} />
            <Field label="Floors" value={p.floors} onChange={(floors) => up({ floors })} placeholder="G+2" />
            <Field label="Place" value={p.place} onChange={(place) => up({ place })} />
          </div>
        )}
      />
    </Group>
  );
}

export function AboutEditor({ value: v, onChange }: Editor<AboutContent>) {
  const set = <K extends keyof AboutContent>(k: K) => (x: AboutContent[K]) => onChange({ ...v, [k]: x });
  return (
    <div className="space-y-6">
      <Group title="Page header">
        <Field label="Title" value={v.headerTitle} onChange={set("headerTitle")} />
        <Area label="Subtitle" value={v.headerSubtitle} onChange={set("headerSubtitle")} rows={2} />
      </Group>
      <Group title="About us">
        <StringList label="Paragraphs" items={v.paragraphs} onChange={set("paragraphs")} addLabel="Add paragraph" multiline />
        <ImageInput label="Company profile image" value={v.profileImage} onChange={set("profileImage")} aspect="aspect-[3/4]" />
      </Group>
      <Group title="Vision & mission">
        <Area label="Vision" value={v.vision} onChange={set("vision")} rows={3} />
        <StringList label="Mission points" items={v.mission} onChange={set("mission")} addLabel="Add mission point" multiline />
      </Group>
      <ProjectsEditor label="Completed projects" value={v.completed} onChange={set("completed")} />
      <ProjectsEditor label="Ongoing projects" value={v.ongoing} onChange={set("ongoing")} />
      <Group title="Construction materials">
        <ItemList
          items={v.materials}
          onChange={set("materials")}
          title={(m) => `${m.item} — ${m.spec}`}
          newItem={() => ({ item: "", spec: "" })}
          addLabel="Add material"
          render={(m, up) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Item" value={m.item} onChange={(item) => up({ item })} placeholder="Cement" />
              <Field label="Brands / spec" value={m.spec} onChange={(spec) => up({ spec })} placeholder="Star / Dalmia / UltraTech" />
            </div>
          )}
        />
      </Group>
    </div>
  );
}

/* ----------------------------------------------------------------- team */

export function TeamEditor({ value, onChange }: Editor<TeamMember[]>) {
  return (
    <Group title="MD Group members" subtitle="Shown in the home-page carousel, the app and the about page, in this order.">
      <ItemList
        items={value}
        onChange={onChange}
        title={(m) => (m.role ? `${m.name} — ${m.role}` : m.name)}
        newItem={() => ({ slug: "", name: "", role: "", photo: "", bio: "" })}
        addLabel="Add member"
        render={(m, up) => (
          <>
            <ImageInput label="Photo" value={m.photo} onChange={(photo) => up({ photo })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" value={m.name} onChange={(name) => up({ name })} />
              <Field label="Role" value={m.role} onChange={(role) => up({ role })} placeholder="Senior Architect" />
            </div>
            <Area label="Short bio" value={m.bio} onChange={(bio) => up({ bio })} rows={3} />
          </>
        )}
      />
    </Group>
  );
}

/* ------------------------------------------------------------- services */

const slugHint = "Page address /services/… — leave blank to make it from the title. Changing it breaks links shared earlier.";

function SubsectionFields({ s, up }: { s: ServiceSubsection; up: (p: Partial<ServiceSubsection>) => void }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" value={s.title} onChange={(title) => up({ title })} />
        <Field label="Slug" value={s.slug} onChange={(slug) => up({ slug })} hint={slugHint} />
      </div>
      <Area label="Short line" value={s.short} onChange={(short) => up({ short })} rows={2} />
      <Area label="Full description" value={s.description} onChange={(description) => up({ description })} rows={4} />
      <StringList label="What's included" items={s.features} onChange={(features) => up({ features })} addLabel="Add point" />
    </>
  );
}

const blankSub = (): ServiceSubsection => ({ slug: "", title: "", short: "", description: "", features: [] });

export function ServicesEditor({ value: v, onChange }: Editor<ServicesContent>) {
  const set = <K extends keyof ServicesContent>(k: K) => (x: ServicesContent[K]) => onChange({ ...v, [k]: x });
  const pages = allServicesOf(v).filter((s) => s.slug);

  return (
    <div className="space-y-6">
      <Group title="Service categories & sub-services" subtitle="The service cards on the home page, the Services menu, the app and the booking form.">
        <ItemList<ServiceCategory>
          items={v.categories}
          onChange={set("categories")}
          title={(c) => `${c.title} (${c.subsections.length})`}
          newItem={() => ({ slug: "", title: "", short: "", icon: "building", accent: serviceAccents[0].value, subsections: [] })}
          addLabel="Add category"
          render={(c, up) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Category title" value={c.title} onChange={(title) => up({ title })} />
                <Field label="Slug" value={c.slug} onChange={(slug) => up({ slug })} hint="Leave blank to make it from the title" />
              </div>
              <Area label="Short line" value={c.short} onChange={(short) => up({ short })} rows={2} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Select label="Icon" value={c.icon} options={serviceIcons} onChange={(icon) => up({ icon })} />
                <Select label="Colour" value={c.accent} options={serviceAccents} onChange={(accent) => up({ accent })} />
              </div>
              <div className="rounded-2xl bg-navy-50/70 p-3">
                <p className="mb-3 text-sm font-bold">Sub-services in {c.title || "this category"}</p>
                <ItemList<ServiceSubsection> items={c.subsections} onChange={(subsections) => up({ subsections })} title={(s) => s.title} newItem={blankSub} addLabel="Add sub-service" render={(s, upSub) => <SubsectionFields s={s} up={upSub} />} />
              </div>
            </>
          )}
        />
      </Group>

      <Group title="Main services" subtitle="Service pages like /services/construction and /services/interior.">
        <ItemList<Service>
          items={v.services}
          onChange={set("services")}
          title={(s) => s.title}
          newItem={() => ({ ...blankSub(), icon: "building", accent: serviceAccents[0].value })}
          addLabel="Add service"
          render={(s, up) => (
            <>
              <SubsectionFields s={s} up={up} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Select label="Icon" value={s.icon} options={serviceIcons} onChange={(icon) => up({ icon })} />
                <Select label="Colour" value={s.accent} options={serviceAccents} onChange={(accent) => up({ accent })} />
              </div>
            </>
          )}
        />
      </Group>

      <Group title="Featured services" subtitle="Listed on the Services page, in the footer and the moving ticker on the home page. Save new services first to pick them here.">
        <ItemList
          items={v.featured}
          onChange={set("featured")}
          title={(f) => f.title}
          newItem={() => ({ title: pages[0]?.title ?? "", slug: pages[0]?.slug ?? "" })}
          addLabel="Add featured service"
          render={(f, up) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name to show" value={f.title} onChange={(title) => up({ title })} />
              <Select
                label="Opens the page of"
                value={f.slug}
                options={[...(pages.some((p) => p.slug === f.slug) ? [] : [{ value: f.slug, label: f.slug || "— choose —" }]), ...pages.map((p) => ({ value: p.slug, label: p.title }))]}
                onChange={(slug) => up({ slug })}
              />
            </div>
          )}
        />
      </Group>
    </div>
  );
}
