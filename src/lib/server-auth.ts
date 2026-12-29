import "server-only";
import type { DecodedIdToken } from "firebase-admin/auth";
import { adminAuth, adminDb } from "./firebase-admin";
import type { UserProfile } from "./types";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function requireUser(req: Request): Promise<DecodedIdToken> {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new HttpError(401, "Not logged in");
  const auth = adminAuth();
  try {
    return await auth.verifyIdToken(token);
  } catch (error) {
    console.error("Firebase ID token verification failed", error);
    throw new HttpError(401, "Session expired, please log in again");
  }
}

export async function getProfile(uid: string) {
  const snap = await adminDb().collection("users").doc(uid).get();
  return snap.exists ? (snap.data() as UserProfile) : null;
}

export function adminEmails() {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function errorResponse(e: unknown) {
  const status = e instanceof HttpError ? e.status : 500;
  const message = e instanceof Error ? e.message : "Something went wrong";
  if (status === 500) console.error(e);
  return Response.json({ error: message }, { status });
}

/** Signed-in user whose profile role is admin (main website admin), or a 401/403 error. */
export async function requireAdmin(req: Request) {
  const user = await requireUser(req);
  const profile = await getProfile(user.uid);
  if (profile?.role !== "admin") throw new HttpError(403, "Admins only");
  return user;
}

/**
 * Someone allowed to manage the app, or a 401/403 error: a PWA admin (`pwaAdmins/{uid}`), or a main admin
 * who used the Website / App toggle (`main: true`). PWA admins never pass requireAdmin().
 */
export async function requirePwaAdmin(req: Request) {
  const user = await requireUser(req);
  const [snap, profile] = await Promise.all([adminDb().collection("pwaAdmins").doc(user.uid).get(), getProfile(user.uid)]);
  const main = profile?.role === "admin";
  if (!main && !snap.exists) throw new HttpError(403, "This is not a PWA admin login. A main admin can create one on the website: Admin → App → Logins.");
  return { uid: user.uid, email: user.email || "", name: String((main ? profile?.name : snap.data()?.name) || "Admin"), main };
}

/** Firestore data with every timestamp as milliseconds, ready for JSON. */
export function plain(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(plain);
  if (!v || typeof v !== "object") return v;
  const t = v as { toMillis?: () => number };
  if (typeof t.toMillis === "function") return t.toMillis();
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)]));
}
