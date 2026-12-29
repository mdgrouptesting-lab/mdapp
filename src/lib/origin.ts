/** Header every client sends so the server can save where a record was posted. */
export const CLIENT_HEADER = "X-MD-Client";

/**
 * Saved on every record people create:
 * postedFrom: "website" | "app"; appType: "pwa" (installed web app), "android" or "ios" — null on the website.
 */
export type PostOrigin = { postedFrom: "website" | "app"; appType: "pwa" | "android" | "ios" | null };

export function postOrigin(req: Request, bodySource?: unknown): PostOrigin {
  const client = req.headers.get(CLIENT_HEADER);
  if (client === "pwa" || client === "android" || client === "ios") return { postedFrom: "app", appType: client };
  if (client === "website") return { postedFrom: "website", appType: null };
  // builds from before the header: the Android app sends no Origin, browsers always do
  if (!req.headers.get("origin")) return { postedFrom: "app", appType: "android" };
  return bodySource === "pwa" ? { postedFrom: "app", appType: "pwa" } : { postedFrom: "website", appType: null };
}
