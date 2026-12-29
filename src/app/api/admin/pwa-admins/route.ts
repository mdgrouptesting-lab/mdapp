import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { adminEmails, errorResponse, getProfile, HttpError, plain, requireAdmin } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

/** Main website admins create and remove the separate logins used at /pwa-admin. */
export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const snap = await adminDb().collection("pwaAdmins").get();
    return Response.json({ items: snap.docs.map((d) => ({ ...(plain(d.data()) as object), id: d.id })) });
  } catch (e) {
    return errorResponse(e);
  }
}

/** { name, email, password } — always a new account, never an existing member's or main admin's. */
export async function POST(req: Request) {
  try {
    const admin = await requireAdmin(req);
    const body = await req.json().catch(() => ({}));
    const name = String(body.name ?? "").trim().slice(0, 80);
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (!name) throw new HttpError(400, "Enter a name");
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, "Enter a valid email");
    if (password.length < 8) throw new HttpError(400, "The password needs at least 8 characters");
    const taken = "This email already has an account. Use a different email for the PWA admin.";
    if (adminEmails().includes(email)) throw new HttpError(409, taken);
    const user = await adminAuth()
      .createUser({ email, password, displayName: name })
      .catch((e) => {
        if (e?.code === "auth/email-already-exists") throw new HttpError(409, taken);
        throw e;
      });
    await adminDb().collection("pwaAdmins").doc(user.uid).set({ name, email, createdBy: admin.email || admin.uid, createdAt: FieldValue.serverTimestamp() });
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

/** { id } — access ends at once. */
export async function DELETE(req: Request) {
  try {
    await requireAdmin(req);
    const { id } = await req.json().catch(() => ({}));
    const ref = adminDb().collection("pwaAdmins").doc(String(id || "-"));
    if (!(await ref.get()).exists) throw new HttpError(404, "Login not found");
    await ref.delete();
    // the account was made only for the PWA admin; keep it if the person also became a member with it
    if (!(await getProfile(String(id)))) await adminAuth().deleteUser(String(id)).catch(() => {});
    return Response.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
