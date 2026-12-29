import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, plain, requirePwaAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

/** Membership payments, newest first. */
export async function GET(req: Request) {
  try {
    await requirePwaAdmin(req);
    const snap = await adminDb().collection("payments").orderBy("createdAt", "desc").get();
    return Response.json({ items: snap.docs.map((d) => ({ ...(plain(d.data()) as object), id: d.id })) });
  } catch (e) {
    return errorResponse(e);
  }
}
