import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";

/**
 * Web app manifest. Android uses it to install the PWA like a native app:
 * home-screen icon, splash screen (name + icon on background_color), status-bar colour
 * (theme_color, matches the in-app top bar) and long-press shortcuts.
 */
export default function manifest(): MetadataRoute.Manifest & { launch_handler?: { client_mode: string } } {
  return {
    id: "/",
    name: siteConfig.legalName,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone"],
    orientation: "portrait",
    background_color: "#0d1b38",
    theme_color: "#0d1b38",
    categories: ["business", "lifestyle", "productivity"],
    prefer_related_applications: false,
    launch_handler: { client_mode: "navigate-existing" },
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Book a site visit", short_name: "Book", url: "/booking", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Report a problem", short_name: "Report", url: "/dashboard/client/new-request", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Services", short_name: "Services", url: "/services", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
