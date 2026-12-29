import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
// getReactNativePersistence exists only in Firebase's React Native build
// @ts-ignore -- missing from the default (web) typings
import { getAuth, getReactNativePersistence, initializeAuth, type Auth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { api } from "./api";

/**
 * The same Firebase project as the website, so accounts, bookings and requests are shared.
 * These are the public web-app values the website already sends to every browser — not secrets.
 */
const firebaseConfig = {
  apiKey: "AIzaSyDXyaGPksoAq-MD89UJDHKybs5HJpHjiBc",
  authDomain: "md-android-app-f7480.firebaseapp.com",
  projectId: "md-android-app-f7480",
  storageBucket: "md-android-app-f7480.firebasestorage.app",
  messagingSenderId: "674077099960",
  appId: "1:674077099960:web:c28a561a726f42f4f3f14d",
};
export const storageBucket = firebaseConfig.storageBucket;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function makeAuth(): Auth {
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    return getAuth(app); // already initialised (fast refresh)
  }
}

export const auth = makeAuth();
export const db = getFirestore(app);

/** Backend request with the signed-in user's Firebase ID token. */
export async function authedApi<R = any>(path: string, init: { method?: string; body?: unknown } = {}): Promise<R> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in first");
  return api<R>(path, { ...init, token: await user.getIdToken() });
}
