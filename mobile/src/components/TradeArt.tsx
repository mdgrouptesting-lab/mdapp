import {
  AirVent, AppWindow, BatteryCharging, Boxes, BrickWall, Bug, Building2, Cctv, CloudRain, Construction, Cylinder, Drill, Droplet, Droplets, Fan, Fence, Flame,
  FlaskConical, Flower2, Frame, Grid2x2, Hammer, HardHat, House, Lamp, Layers, Lightbulb, Link2, Map as MapIcon, MapPin, Paintbrush, PaintRoller, PenTool, Rows3,
  Ruler, ShieldCheck, Shovel, Snowflake, Sofa, Sparkles, SprayCan, Sun, Toilet, Tractor, Trash2, Umbrella, Warehouse, Waves, Wrench, Zap, type LucideIcon,
} from "lucide-react-native";
import { View } from "react-native";
import { shadow, tw } from "@/lib/tw";
import type { Trade } from "@/lib/trades";
import { Dots, Glow, Gradient, Ic, T } from "./ui";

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
const iconsOf = (slug: string) => art[slug] ?? ([Wrench, Sparkles] as const);

/** Round gradient badge with the trade's icons — for chips, headers and lists. */
export function TradeBadge({ trade, size }: { trade: Trade; size: number }) {
  const [Main, Accent] = iconsOf(trade.slug);
  return (
    <View style={{ width: size, height: size }}>
      <View style={[tw`flex-1 rounded-full`, { boxShadow: shadow.md }]}>
        <View style={tw`flex-1 items-center justify-center overflow-hidden rounded-full`}>
          <Gradient c={trade.tile} />
          <View style={[tw`absolute rounded-full border border-white/30`, { left: size * 0.12, right: size * 0.12, top: size * 0.12, bottom: size * 0.12 }]} />
          <Ic i={Main} size={size / 2} c="#fff" w={2.2} />
        </View>
      </View>
      <View style={[tw`absolute items-center justify-center rounded-full bg-white`, { right: -4, bottom: -4, width: size * 0.38 + 4, height: size * 0.38 + 4 }]}>
        <Ic i={Accent} size={size * 0.38 * 0.6} w={2.4} />
      </View>
    </View>
  );
}

/** Decorated tile art: gradient, dot pattern, glow, rings, glass icon and a watermark. Parent clips it. */
export function TradeTileArt({ trade, index }: { trade: Trade; index: number }) {
  const [Main, Accent] = iconsOf(trade.slug);
  return (
    <>
      <View pointerEvents="none" style={tw`absolute inset-0 overflow-hidden`}>
        <Gradient c={trade.tile} />
        <Dots opacity={0.16} />
        <Glow c={trade.glow.replace("bg-", "")} size={176} opacity={0.5} style={{ right: -64, top: -64 }} />
        <View style={[tw`absolute h-32 w-32 rounded-full border-white/10`, { right: -40, bottom: -40, borderWidth: 10 }]} />
        <View style={[tw`absolute h-20 w-20 rounded-full border-white/10`, { right: -16, bottom: -16, borderWidth: 6 }]} />
        <Ic i={Main} size={80} c="rgba(255,255,255,.15)" w={1.4} style={{ position: "absolute", right: 4, bottom: -12, transform: [{ rotate: "-14deg" }] }} />
        <T s="absolute right-3 top-3 font-mono text-[10px] leading-4 tracking-widest text-white/60">{String(index + 1).padStart(2, "0")}</T>
      </View>
      <View style={[tw`h-14 w-14 items-center justify-center rounded-2xl border border-white/40 bg-white/20`]}>
        <Ic i={Main} size={28} c="#fff" w={2.2} />
        <View style={[tw`absolute h-6 w-6 items-center justify-center rounded-full bg-white`, { right: -7, bottom: -7, boxShadow: shadow.sm }]}>
          <Ic i={Accent} size={14} w={2.5} />
        </View>
      </View>
    </>
  );
}
