import {
  AirVent, AppWindow, BatteryCharging, Boxes, BrickWall, Bug, Building2, Cctv, CloudRain, Construction, Cylinder, Drill, Droplet, Droplets, Fan, Fence, Flame,
  FlaskConical, Flower2, Frame, Grid2x2, Hammer, HardHat, House, Lamp, Layers, Lightbulb, Link2, Map as MapIcon, MapPin, Paintbrush, PaintRoller, PenTool, Rows3,
  Ruler, ShieldCheck, Shovel, Snowflake, Sofa, Sparkles, SprayCan, Sun, Toilet, Tractor, Trash2, Umbrella, Warehouse, Waves, Wrench, Zap, type LucideIcon,
} from "lucide-react";
import type { Trade } from "@/lib/trades";
import { cn } from "@/lib/utils";

/** Main + accent icon for each trade. */
const art: Record<string, [LucideIcon, LucideIcon]> = {
  plumber: [Wrench, Droplets],
  electrician: [Zap, Lightbulb],
  mason: [BrickWall, HardHat],
  painter: [PaintRoller, Paintbrush],
  carpenter: [Hammer, Ruler],
  tiles: [Grid2x2, Sparkles],
  welder: [Flame, Drill],
  "ac-appliance": [AirVent, Snowflake],
  "false-ceiling": [Layers, Fan],
  waterproofing: [Umbrella, CloudRain],
  cleaning: [SprayCan, Sparkles],
  "pest-control": [Bug, ShieldCheck],
  "glass-aluminium": [AppWindow, Frame],
  borewell: [Waves, Drill],
  "water-tank": [Cylinder, Droplet],
  drainage: [Toilet, Waves],
  gardening: [Shovel, Flower2],
  cctv: [Cctv, ShieldCheck],
  solar: [Sun, BatteryCharging],
  flooring: [Rows3, Ruler],
  "rod-binder": [Fence, Link2],
  shuttering: [Boxes, HardHat],
  roofing: [Warehouse, CloudRain],
  demolition: [Construction, Trash2],
  excavation: [Tractor, Shovel],
  // MD Group's own services, by category icon
  "svc-map": [MapIcon, MapPin],
  "svc-ruler": [Ruler, PenTool],
  "svc-building": [Building2, HardHat],
  "svc-flask": [FlaskConical, Layers],
  "svc-layers": [Layers, Shovel],
  "svc-sofa": [Sofa, Lamp],
  "svc-home": [House, Hammer],
};

export const tradeIcons = (slug: string) => art[slug] ?? [Wrench, Sparkles];

/** Round gradient badge with the trade's icons — for chips, headers and lists. */
export function TradeBadge({ trade, className, iconClass = "h-1/2 w-1/2" }: { trade: Trade; className?: string; iconClass?: string }) {
  const [Main, Accent] = tradeIcons(trade.slug);
  return (
    <span className={cn("relative grid shrink-0 place-items-center rounded-full bg-gradient-to-br text-white shadow-md", trade.tile, className)}>
      <span aria-hidden="true" className="absolute inset-[12%] rounded-full border border-white/30" />
      <Main className={cn("relative drop-shadow", iconClass)} strokeWidth={2.2} />
      <span className="absolute -bottom-0.5 -right-0.5 grid h-[38%] w-[38%] place-items-center rounded-full bg-white text-navy-900 shadow ring-2 ring-white">
        <Accent className="h-[60%] w-[60%]" strokeWidth={2.4} />
      </span>
    </span>
  );
}

/** Decorated tile art: gradient, dot pattern, glow, rings, glass icon and a watermark. */
export function TradeTileArt({ trade, index }: { trade: Trade; index: number }) {
  const [Main, Accent] = tradeIcons(trade.slug);
  return (
    <>
      <span aria-hidden="true" className={cn("absolute inset-0 bg-gradient-to-br", trade.tile)} />
      <span aria-hidden="true" className="absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,.9)_1px,transparent_1.2px)] [background-size:12px_12px] [mask-image:linear-gradient(160deg,black,transparent_70%)]" />
      <span aria-hidden="true" className={cn("absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-50 blur-2xl", trade.glow)} />
      <span aria-hidden="true" className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full border-[10px] border-white/10" />
      <span aria-hidden="true" className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full border-[6px] border-white/10" />
      <Main aria-hidden="true" className="absolute -bottom-3 right-1 h-20 w-20 rotate-[-14deg] text-white/15" strokeWidth={1.4} />
      <span aria-hidden="true" className="absolute right-3 top-3 font-mono text-[10px] font-bold tracking-widest text-white/60">{String(index + 1).padStart(2, "0")}</span>

      <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,.45),0_8px_18px_-6px_rgba(0,0,0,.35)] ring-1 ring-white/40 backdrop-blur-sm">
        <Main className="h-7 w-7 drop-shadow" strokeWidth={2.2} />
        <span className="absolute -bottom-1.5 -right-1.5 grid h-6 w-6 place-items-center rounded-full bg-white text-navy-900 shadow">
          <Accent className="h-3.5 w-3.5" strokeWidth={2.5} />
        </span>
      </span>
    </>
  );
}
