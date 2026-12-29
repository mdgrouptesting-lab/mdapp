import Link from "next/link";
import { Globe, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

/** Switches a main admin between the website's settings and the app's settings. Shown on the website only. */
export function AdminToggle({ side, className }: { side: "website" | "app"; className?: string }) {
  const options = [
    { key: "website", href: "/admin-main", label: "Website", Icon: Globe, on: "bg-brand-500 text-white" },
    { key: "app", href: "/pwa-admin", label: "App", Icon: Smartphone, on: "bg-teal-500 text-white" },
  ];
  return (
    <nav aria-label="Choose website or app settings" className={cn("grid grid-cols-2 rounded-full bg-black/30 p-1", className)}>
      {options.map(({ key, href, label, Icon, on }) => (
        <Link
          key={key}
          href={href}
          aria-current={key === side ? "true" : undefined}
          className={cn("flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition", key === side ? on : "text-white/70 hover:text-white")}
        >
          <Icon className="h-3.5 w-3.5" /> {label}
        </Link>
      ))}
    </nav>
  );
}
