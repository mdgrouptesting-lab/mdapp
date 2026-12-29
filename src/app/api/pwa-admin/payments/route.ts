import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, plain, requirePwaAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

/** Membership payments of app members, newest first. Website members' payments are in the main admin. */
export async function GET(req: Request) {
  try {
    await requirePwaAdmin(req);
    const db = adminDb();
    const [payments, users] = await Promise.all([db.collection("payments").orderBy("createdAt", "desc").get(), db.collection("users").where("source", "==", "pwa").select().get()]);
    const app = new Set(users.docs.map((d) => d.id));
    return Response.json({ items: payments.docs.filter((d) => app.has(d.data().uid)).map((d) => ({ ...(plain(d.data()) as object), id: d.id })) });
  } catch (e) {
    return errorResponse(e);
  }
}
