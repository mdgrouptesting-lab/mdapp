import type { Query } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, HttpError, requirePwaAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

/** Who is signed in to the PWA admin, plus the dashboard numbers. */
export async function GET(req: Request) {
  try {
    const me = await requirePwaAdmin(req);
    // the login form at /pwa-admin is for PWA admin accounts; main admins come in through the toggle on the website
    if (me.main && new URL(req.url).searchParams.has("own")) throw new HttpError(403, "Main admins open this from the website: Admin → App. In the app, use a PWA admin login.");
    const db = adminDb();
    const count = (q: Query) => q.count().get().then((s) => s.data().count);
    const users = db.collection("users").where("source", "==", "pwa");
    const [requests, bookings, problems, workers, pendingWorkers, customers] = await Promise.all([
      count(db.collection("homeRequests").where("status", "==", "new")),
      count(db.collection("bookings").where("status", "==", "pending")),
      count(db.collection("serviceRequests").where("status", "==", "new").where("source", "==", "pwa")),
      count(users.where("role", "==", "worker")),
      count(users.where("verification.status", "==", "pending")),
      count(users.where("role", "==", "client")),
    ]);
    return Response.json({ me, stats: { requests, bookings, problems, workers, pendingWorkers, customers } });
  } catch (e) {
    return errorResponse(e);
  }
}
