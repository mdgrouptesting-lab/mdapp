import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

let _app: App | undefined;

export function adminConfigured() {
  return Boolean(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY);
}

function adminApp(): App {
  if (_app) return _app;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (projectId && clientProjectId && projectId !== clientProjectId) {
    throw new Error("FIREBASE_PROJECT_ID must match NEXT_PUBLIC_FIREBASE_PROJECT_ID.");
  }
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;
  const privateKey = rawPrivateKey
    ?.trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\\r?\\n/g, "\n")
    .replace(/\r\n/g, "\n");
  if (privateKey !== undefined && (!privateKey.startsWith("-----BEGIN PRIVATE KEY-----") || !privateKey.includes("-----END PRIVATE KEY-----"))) {
    throw new Error("FIREBASE_PRIVATE_KEY must be the private_key PEM value from the Firebase service-account JSON.");
  }
  if (getApps().length) {
    _app = getApps()[0]!;
    return _app;
  }
  if (!adminConfigured()) {
    throw new Error("Firebase Admin is not configured. Fill FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in .env.local");
  }
  _app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: privateKey!,
    }),
  });
  return _app;
}

export const adminAuth = () => getAuth(adminApp());
export const adminDb = () => getFirestore(adminApp());
/** the project storage bucket (same one the browser uploads to) */
export const adminBucket = () => getStorage(adminApp()).bucket(process.env.FIREBASE_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
