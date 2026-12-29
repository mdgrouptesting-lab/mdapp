import { servicePhoto } from "@/lib/servicePhotos";
import type { Trade } from "@/lib/trades";
import { cn } from "@/lib/utils";

const photoOf = (trade: Trade) => trade.photo ?? servicePhoto(trade.slug);

/** Fills its (relative, overflow-hidden) parent with a service photo. */
export function ServicePhoto({ src, className }: { src?: string; className?: string }) {
  if (!src) return null;
  // decorative: the service name is always written next to it
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" decoding="async" className={cn("absolute inset-0 h-full w-full object-cover", className)} />;
}

/** Round photo of the trade — for chips, headers and lists. */
export function TradeBadge({ trade, className }: { trade: Trade; className?: string }) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden rounded-full bg-gradient-to-br shadow-md ring-2 ring-white", trade.tile, className)}>
      <ServicePhoto src={photoOf(trade)} />
    </span>
  );
}

/** Photo background of a tile or header, darkened at the bottom so white text stays readable. */
export function TradeTileArt({ trade }: { trade: Trade }) {
  return (
    <>
      <span aria-hidden="true" className={cn("absolute inset-0 bg-gradient-to-br", trade.tile)} />
      <ServicePhoto src={photoOf(trade)} className="transition-transform duration-500 group-hover:scale-105" />
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/55 to-navy-950/10" />
    </>
  );
}
