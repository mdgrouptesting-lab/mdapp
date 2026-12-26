import { randomUUID } from "node:crypto";
import { adminBucket } from "@/lib/firebase-admin";
import { errorResponse, HttpError } from "@/lib/server-auth";

export const runtime = "nodejs";

const MAX_BYTES = 4 * 1024 * 1024;

/** jpeg / png / webp only — checked from the file's first bytes, not its name */
function sniff(b: Buffer): { ext: string; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b.subarray(1, 4).toString() === "PNG") return { ext: "png", type: "image/png" };
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return { ext: "webp", type: "image/webp" };
  return null;
}

/**
 * Photo upload for the web app's home-service request form (works without login).
 * multipart field "file" → { url } (a Firebase Storage download link)
 */
export async function POST(req: Request) {
  try {
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!file || typeof file === "string") throw new HttpError(400, "No photo received");
    if (file.size > MAX_BYTES) throw new HttpError(413, "Photo is too large (max 4 MB)");
    const buf = Buffer.from(await file.arrayBuffer());
    const kind = sniff(buf);
    if (!kind) throw new HttpError(400, "Only JPG, PNG or WebP photos are allowed");

    const bucket = adminBucket();
    const token = randomUUID();
    const path = `home-requests/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${kind.ext}`;
    await bucket.file(path).save(buf, {
      resumable: false,
      contentType: kind.type,
      metadata: { cacheControl: "public, max-age=31536000", metadata: { firebaseStorageDownloadTokens: token } },
    });
    const url = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media&token=${token}`;
    return Response.json({ url });
  } catch (e) {
    return errorResponse(e);
  }
}
