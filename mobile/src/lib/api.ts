import { Platform } from "react-native";

/** The website that hosts the backend (all /api/* routes). Override with EXPO_PUBLIC_API_URL when testing locally. */
export const SITE_URL = (process.env.EXPO_PUBLIC_API_URL || "https://mdapp.creativelink.co.in").replace(/\/$/, "");

/** JSON request to the backend; throws an Error with the server's message. */
export async function api<R = any>(path: string, init: { method?: string; body?: unknown; token?: string } = {}): Promise<R> {
  let res: Response;
  try {
    res = await fetch(`${SITE_URL}${path}`, {
      method: init.method ?? "GET",
      headers: { "Content-Type": "application/json", "X-MD-Client": Platform.OS, ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}) },
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
    });
  } catch {
    throw new Error("Could not reach MD Group. Check your internet connection.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data as R;
}
