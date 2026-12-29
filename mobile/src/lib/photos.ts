import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import { SITE_URL } from "./api";
import { auth, storageBucket } from "./firebase";

export type Photo = { uri: string; width?: number; height?: number };

/** Shrink a photo (max 1600 px, JPEG) so uploads are quick on mobile data. */
async function compress(p: Photo, maxSide = 1600) {
  const long = Math.max(p.width ?? 0, p.height ?? 0);
  const resize = long > maxSide ? [{ resize: (p.width ?? 0) >= (p.height ?? 0) ? { width: maxSide } : { height: maxSide } }] : [];
  const out = await ImageManipulator.manipulateAsync(p.uri, resize, { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG });
  return out.uri;
}

/** Upload to Firebase Storage as the signed-in user; returns the public download URL. */
export async function uploadPhoto(p: Photo, folder: string): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in first");
  const uri = await compress(p);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const base = `https://firebasestorage.googleapis.com/v0/b/${storageBucket}/o`;
  const res = await FileSystem.uploadAsync(`${base}?uploadType=media&name=${encodeURIComponent(path)}`, uri, {
    httpMethod: "POST",
    uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
    headers: { "Content-Type": "image/jpeg", Authorization: `Firebase ${await user.getIdToken()}` },
  });
  const token = res.status < 300 ? String(JSON.parse(res.body).downloadTokens || "").split(",")[0] : "";
  if (!token) throw new Error(`Could not upload the photo (${res.status})`);
  return `${base}/${encodeURIComponent(path)}?alt=media&token=${token}`;
}

/** For the home-service request form: signed in → Firebase Storage; guest (or if that fails) → through our server. */
export async function uploadRequestPhoto(p: Photo): Promise<string> {
  const user = auth.currentUser;
  if (user) {
    try {
      return await uploadPhoto(p, `requests/${user.uid}`);
    } catch {
      /* fall back to the server upload */
    }
  }
  const res = await FileSystem.uploadAsync(`${SITE_URL}/api/uploads`, await compress(p), {
    httpMethod: "POST",
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    fieldName: "file",
    mimeType: "image/jpeg",
  });
  let data: { url?: string; error?: string } = {};
  try {
    data = JSON.parse(res.body);
  } catch {
    /* not JSON */
  }
  if (res.status >= 300 || !data.url) throw new Error(data.error || "Could not upload the photo");
  return data.url;
}
