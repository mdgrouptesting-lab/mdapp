import AsyncStorage from "@react-native-async-storage/async-storage";
import type { GeoPoint } from "./trades";

const AREA_KEY = "md-home-area";
const SIDE_KEY = "md-side";
export type Side = "worker" | "client";

/** The customer's chosen area (shared by Home solutions, worker lists and requests). */
export async function loadHomeArea(): Promise<GeoPoint | null> {
  try {
    const v = JSON.parse((await AsyncStorage.getItem(AREA_KEY)) || "null");
    return v && typeof v.lat === "number" && typeof v.lng === "number" ? v : null;
  } catch {
    return null;
  }
}
export const saveHomeArea = (p: GeoPoint) => AsyncStorage.setItem(AREA_KEY, JSON.stringify(p)).catch(() => {});

/** Which side of the app was picked on the start screen (used by the sign-in screen). */
export const loadSide = async (): Promise<Side> => ((await AsyncStorage.getItem(SIDE_KEY).catch(() => null)) === "worker" ? "worker" : "client");
export const saveSide = (s: Side) => AsyncStorage.setItem(SIDE_KEY, s).catch(() => {});
