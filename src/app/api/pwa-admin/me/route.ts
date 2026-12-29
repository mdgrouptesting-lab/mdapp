import type { Query } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, requirePwaAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

/** Who is signed in to the PWA admin, plus the dashboard numbers. */
export async function GET(req: Request) {
  try {
    const me = await requirePwaAdmin(req);
    const db = adminDb();
    const count = (q: Query) => q.count().get().then((s) => s.data().count);
    const users = db.collection("users");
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
