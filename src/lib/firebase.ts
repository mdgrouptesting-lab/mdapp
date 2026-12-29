"use client";

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL, type FirebaseStorage } from "firebase/storage";
import { clientHeader } from "./appMode";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const PWA_ADMIN = "pwa-admin";
const appNamed = (name = "[DEFAULT]"): FirebaseApp => getApps().find((a) => a.name === name) ?? initializeApp(firebaseConfig, name);
const app = () => appNamed();

/* Lazy getters so the site still builds/renders before .env is filled in. */
export const fbAuth = (): Auth => getAuth(app());
/** The PWA admin has its own sign-in session, separate from customers, workers and the main website admin. */
export const fbPwaAdminAuth = (): Auth => getAuth(appNamed(PWA_ADMIN));
export const fbDb = (): Firestore => getFirestore(app());
export const fbStorage = (): FirebaseStorage => getStorage(app());

const MAX_MB = 5;

/** Upload an image to Firebase Storage and return its public download URL. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Only image files are allowed");
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`Each image must be under ${MAX_MB} MB`);
  const safe = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-60);
  const r = ref(fbStorage(), `${folder}/${Date.now()}-${safe}`);
  await uploadBytes(r, file, { contentType: file.type });
  return getDownloadURL(r);
}

/** fetch() wrapper that attaches the signed-in user's Firebase ID token. */
export async function authedFetch(input: string, init: RequestInit = {}, auth: Auth = fbAuth()) {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in first");
  const token = await user.getIdToken();
  const res = await fetch(input, {
    ...init,
    headers: { "Content-Type": "application/json", ...clientHeader(), ...(init.headers || {}), Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

/** who is using the PWA admin: its own login, or a main admin who switched over on the website */
let pwaAdminIsMain = false;
export const setPwaAdminIsMain = (main: boolean) => void (pwaAdminIsMain = main);
export const pwaAdminFetch = (input: string, init: RequestInit = {}) => authedFetch(input, init, pwaAdminIsMain ? fbAuth() : fbPwaAdminAuth());
