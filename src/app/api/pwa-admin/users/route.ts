import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { pricing } from "@/lib/config";
import { adminDb } from "@/lib/firebase-admin";
import { errorResponse, getProfile, HttpError, plain, requirePwaAdmin } from "@/lib/server-auth";
import type { UserProfile } from "@/lib/types";
import { isSubscriptionActive, toDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const YEAR_MS = 365 * 86400000;

/** App members only. ?role=worker | client — newest first, with `active` = membership paid. */
export async function GET(req: Request) {
  try {
    await requirePwaAdmin(req);
    const role = new URL(req.url).searchParams.get("role") === "worker" ? "worker" : "client";
    const snap = await adminDb().collection("users").where("role", "==", role).where("source", "==", "pwa").limit(1000).get();
    const items = snap.docs
      .map((d) => ({ ...(plain(d.data()) as { createdAt?: number }), id: d.id, active: isSubscriptionActive((d.data() as UserProfile).subscription) }))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return Response.json({ items });
  } catch (e) {
    return errorResponse(e);
  }
}

/** { id, action: verify | reject | activate | deactivate | move, note? } — move hands the account to the website admin (main admins only) */
export async function PATCH(req: Request) {
  try {
    const admin = await requirePwaAdmin(req);
    const { id, action, note } = await req.json().catch(() => ({}));
    const profile = id ? await getProfile(String(id)) : null;
    if (!profile || profile.role === "admin" || profile.source !== "pwa") throw new HttpError(404, "Member not found");
    const db = adminDb();
    const ref = db.collection("users").doc(String(id));
    const updatedAt = FieldValue.serverTimestamp();

    if (action === "verify" || action === "reject") {
      if (profile.role !== "worker") throw new HttpError(400, "Only workers are verified");
      await ref.update({ "verification.status": action === "verify" ? "verified" : "rejected", "verification.note": String(note ?? "").slice(0, 300), updatedAt });
    } else if (action === "move") {
      if (!admin.main) throw new HttpError(403, "Only a main admin can move an account to the website");
      await ref.update({ source: "web", updatedAt });
    } else if (action === "deactivate") {
      await ref.update({ "subscription.status": "inactive", updatedAt });
    } else if (action === "activate") {
      // cash / UPI received: activate and keep a payment record
      const plan = profile.role;
      const ends = toDate(profile.subscription?.expiresAt)?.getTime() ?? 0;
      const expiresAt = plan === "worker" ? Timestamp.fromMillis(Math.max(ends, Date.now()) + YEAR_MS) : null;
      const batch = db.batch();
      batch.update(ref, { subscription: { status: "active", plan, paidAt: updatedAt, expiresAt }, updatedAt });
      batch.set(db.collection("payments").doc(), {
        uid: String(id), name: profile.name || "", email: profile.email || "", phone: profile.phone || "", plan, amount: pricing[plan].amount,
        orderId: "manual", paymentId: `manual-${Date.now()}`, status: "manual", recordedBy: admin.email, createdAt: updatedAt,
      });
      await batch.commit();
    } else throw new HttpError(400, "Unknown action");
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
