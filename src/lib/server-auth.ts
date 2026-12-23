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

/** Signed-in user whose profile role is admin, or a 401/403 error. */
export async function requireAdmin(req: Request) {
  const user = await requireUser(req);
  const profile = await getProfile(user.uid);
  if (profile?.role !== "admin") throw new HttpError(403, "Admins only");
  return user;
}
