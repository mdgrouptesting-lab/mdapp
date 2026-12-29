"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDown, FileText, House, Info, LayoutGrid, PanelsTopLeft, Phone, UsersRound, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const CONTENT = "/admin-main/content";
const BLOG = "/admin-main/blog";
const items: { tab?: string; href: string; label: string; Icon: LucideIcon }[] = [
  { tab: "settings", href: `${CONTENT}?tab=settings`, label: "Contact & General", Icon: Phone },
  { tab: "home", href: `${CONTENT}?tab=home`, label: "Home Page", Icon: House },
  { tab: "about", href: `${CONTENT}?tab=about`, label: "About Page", Icon: Info },
  { tab: "team", href: `${CONTENT}?tab=team`, label: "Team Members", Icon: UsersRound },
  { tab: "services", href: `${CONTENT}?tab=services`, label: "Services", Icon: LayoutGrid },
  { href: BLOG, label: "Blog Posts", Icon: FileText },
];

/** Sidebar group with everything that changes the website itself. */
export function WebsiteSettingsNav({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const tab = useSearchParams().get("tab") ?? "settings";
  const inside = pathname.startsWith(CONTENT) || pathname.startsWith(BLOG);
  const [toggled, setToggled] = useState<boolean | null>(null);
  const open = toggled ?? inside;
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setToggled(!open)}
        className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-white/5 hover:text-white", inside ? "text-white" : "text-navy-200")}
      >
        <PanelsTopLeft className="h-5 w-5" /> Website Settings
        <ChevronDown className={cn("ml-auto h-4 w-4 transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="ml-5 mt-1 space-y-0.5 border-l border-white/10 pl-3">
          {items.map(({ tab: key, href, label, Icon }) => {
            const active = key ? pathname.startsWith(CONTENT) && tab === key : pathname.startsWith(BLOG);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn("flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition", active ? "bg-gradient-to-r from-brand-400 to-brand-600 text-white" : "text-navy-300 hover:bg-white/5 hover:text-white")}
              >
                <Icon className="h-4 w-4" /> {label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
