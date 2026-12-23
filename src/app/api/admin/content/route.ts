import { revalidatePath, revalidateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { HttpError, errorResponse, getProfile, requireUser } from "@/lib/server-auth";
import { CONTENT_COLLECTION, CONTENT_TAG, readSiteContent } from "@/lib/content/server";
import { normalizeSection } from "@/lib/content/helpers";
import { contentSections, type ContentSection } from "@/lib/content/types";

export const dynamic = "force-dynamic";

async function requireAdmin(req: Request) {
  const user = await requireUser(req);
  const profile = await getProfile(user.uid);
  if (profile?.role !== "admin") throw new HttpError(403, "Admins only");
  return user;
}

function section(v: unknown): ContentSection {
  if (typeof v !== "string" || !contentSections.includes(v as ContentSection)) throw new HttpError(400, "Unknown section");
  return v as ContentSection;
}

function refreshSite() {
  revalidateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}

/** Current website content (saved values, or defaults for sections never saved). */
export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    return Response.json(await readSiteContent());
  } catch (e) {
    return errorResponse(e);
  }
}

/** Save one section: { section, data }. The website updates immediately. */
export async function PUT(req: Request) {
  try {
    const user = await requireAdmin(req);
    const body = await req.json().catch(() => null);
    const key = section(body?.section);
    if (JSON.stringify(body?.data ?? null).length > 600_000) throw new HttpError(413, "Too much content in one save");
    const data = normalizeSection(key, body?.data);
    await adminDb()
      .collection(CONTENT_COLLECTION)
      .doc(key)
      .set({ data, updatedAt: FieldValue.serverTimestamp(), updatedBy: user.email || user.uid });
    refreshSite();
    return Response.json({ ok: true, data });
  } catch (e) {
    return errorResponse(e);
  }
}

/** Reset one section to the original built-in content: ?section=team */
export async function DELETE(req: Request) {
  try {
    await requireAdmin(req);
    const key = section(new URL(req.url).searchParams.get("section"));
    await adminDb().collection(CONTENT_COLLECTION).doc(key).delete();
    refreshSite();
    const content = await readSiteContent();
    return Response.json({ ok: true, data: content[key] });
  } catch (e) {
    return errorResponse(e);
  }
}
