import { LinearGradient } from "expo-linear-gradient";
import { Image, View } from "react-native";
import { SITE_URL } from "@/lib/api";
import { servicePhoto } from "@/lib/servicePhotos";
import { shadow, tw } from "@/lib/tw";
import type { Trade } from "@/lib/trades";
import { Gradient } from "./ui";

const photoOf = (trade: Trade) => trade.photo ?? servicePhoto(trade.slug);

/** Fills its parent with a service photo. Photos load from the website, so they add nothing to the APK. */
export const ServicePhoto = ({ src }: { src?: string }) =>
  src ? <Image source={{ uri: SITE_URL + src }} resizeMode="cover" accessible={false} style={tw`absolute inset-0 h-full w-full`} /> : null;

/** Round photo of the trade — for chips, headers and lists. */
export const TradeBadge = ({ trade, size }: { trade: Trade; size: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, boxShadow: shadow.md }}>
    <View style={tw`flex-1 overflow-hidden rounded-full border-2 border-white`}>
      <Gradient c={trade.tile} />
      <ServicePhoto src={photoOf(trade)} />
    </View>
  </View>
);

/** Photo background of a tile or header, darkened at the bottom so white text stays readable. Parent clips it. */
export const TradeTileArt = ({ trade }: { trade: Trade }) => (
  <View pointerEvents="none" style={tw`absolute inset-0 overflow-hidden`}>
    <Gradient c={trade.tile} />
    <ServicePhoto src={photoOf(trade)} />
    <PhotoShade />
  </View>
);

export const PhotoShade = () => (
  <LinearGradient pointerEvents="none" colors={["rgba(6,13,31,.1)", "rgba(6,13,31,.55)", "rgba(6,13,31,.95)"]} style={tw`absolute inset-0`} />
);
