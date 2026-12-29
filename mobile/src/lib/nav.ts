import { router, type Href } from "expo-router";

/** Go to a top-level screen: from a home screen it stacks on top (back returns home), otherwise it swaps the current one. */
export function goTab(href: string, current: string) {
  if (href === current) return;
  if (href !== "/" && (current === "/home" || current === "/dashboard/worker")) router.push(href as Href);
  else router.dismissTo(href as Href);
}
export const push = (href: string) => router.push(href as Href);
export const replace = (href: string) => router.replace(href as Href);
export const back = (fallback: string) => (router.canGoBack() ? router.back() : replace(fallback));
/** Return to a screen already in the history (e.g. the booking a customer started), or replace the current one with it. */
export const returnTo = (href: string) => router.dismissTo(href as Href);
export const safeNext = (next?: string | string[]) => (typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "");
