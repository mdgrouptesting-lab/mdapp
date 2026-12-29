import { Platform } from "react-native";
import { create } from "twrnc";

/** Same colours as the web app's tailwind.config.ts, so class names can be copied 1:1. */
export const tw = create({
  theme: {
    extend: {
      colors: {
        navy: { 50: "#eef3fb", 100: "#d6e2f5", 200: "#aec4ea", 300: "#7a9dd9", 400: "#4c74c2", 500: "#2f57a6", 600: "#224385", 700: "#1b356b", 800: "#142851", 900: "#0d1b38", 950: "#071026" },
        brand: { 50: "#fff8eb", 100: "#ffecc6", 200: "#ffd688", 300: "#ffbb4a", 400: "#ffa220", 500: "#f98207", 600: "#dd5d02", 700: "#b73e06", 800: "#94300c", 900: "#7a290d" },
      },
      fontFamily: { display: ["Sora_700Bold"], mono: [Platform.OS === "ios" ? "Menlo" : "monospace"] },
    },
  },
});

export const color = (name: string): string => (name.startsWith("#") || name.startsWith("rgb") ? name : tw.color(name) ?? "#0d1b38");

/** "from-sky-400 via-sky-500 to-blue-700" → ["#38bdf8", "#0ea5e9", "#1d4ed8"] */
export function gradientOf(classes: string): [string, string, ...string[]] {
  const pick = (k: string) => classes.match(new RegExp(`(?:^|\\s)${k}-([\\w-]+)`))?.[1];
  const list = [pick("from"), pick("via"), pick("to")].filter((c): c is string => Boolean(c)).map(color);
  return [list[0] ?? "#ffa220", list[1] ?? "#dd5d02", ...list.slice(2)];
}

/** CSS box-shadows from the web app. */
export const shadow = {
  sm: "0 1px 2px rgba(0,0,0,.05)",
  md: "0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1)",
  soft: "0 1px 3px rgba(13,27,56,.12)",
  tiny: "0 1px 2px rgba(13,27,56,.12)",
  card: "0 1px 2px rgba(13,27,56,.06), 0 12px 32px -12px rgba(13,27,56,.18)",
  float: "0 6px 20px -8px rgba(13,27,56,.35)",
  tile: "0 10px 24px -12px rgba(13,27,56,.55)",
  glow: "0 0 0 1px rgba(255,162,32,.25), 0 20px 60px -15px rgba(249,130,7,.45)",
} as const;

export const APP_BG = "#f6f8fc";
