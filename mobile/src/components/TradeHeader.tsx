import { View } from "react-native";
import { trades, type Trade } from "@/lib/trades";
import { tw } from "@/lib/tw";
import { TradeTileArt } from "./TradeArt";
import { T } from "./ui";

/** Coloured header of the "find a worker" and "service request" screens. */
export const TradeHeader = ({ trade, eyebrow }: { trade: Trade; eyebrow: string }) => (
  <View style={tw`overflow-hidden rounded-b-[32px] px-5 pb-6 pt-5`}>
    <TradeTileArt trade={trade} index={Math.max(0, trades.indexOf(trade))} />
    <View style={tw`mt-4`}>
      <T s="text-xs font-semibold uppercase tracking-wider text-white/80">{eyebrow}</T>
      <T accessibilityRole="header" s="mt-1 text-2xl leading-tight font-bold text-white">
        {trade.title}
      </T>
      <T s="mt-1 text-sm text-white/85">{trade.short}</T>
    </View>
  </View>
);
