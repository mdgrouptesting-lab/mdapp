import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * MD Group of Planning & Construction — official logo (generated from the supplied artwork):
 *  /brand/md-logo.png        full logo, dark text  → for light backgrounds
 *  /brand/md-logo-light.png  full logo, white text → for dark backgrounds
 *  /brand/md-mark.png        "MD" + building mark only (app icon / small spaces)
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid shrink-0 place-items-center overflow-hidden rounded-[22%] bg-white p-[12%]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/md-mark.png" alt="" aria-hidden="true" className="h-full w-full object-contain" draggable={false} />
    </span>
  );
}

export function LogoImage({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={light ? "/brand/md-logo-light.png" : "/brand/md-logo.png"}
      alt="MD Group of Planning & Construction"
      width={720}
      height={394}
      className={cn("h-12 w-auto select-none", className)}
      draggable={false}
    />
  );
}

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("group flex shrink-0 items-center", className)} aria-label="MD Group of Planning & Construction — home">
      <LogoImage light={light} className="h-12 transition-transform duration-300 group-hover:scale-[1.03] md:h-14" />
    </Link>
  );
}
