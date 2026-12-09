import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { PwaRegister } from "@/components/PwaRegister";
import { siteConfig } from "@/lib/config";

const sans = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "200 800",
});
const display = localFont({
  src: "./fonts/sora-latin.woff2",
  variable: "--font-display",
  display: "swap",
  weight: "500 800",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: `${siteConfig.name} — Construction, Planning, Soil Testing & Interiors`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  appleWebApp: { capable: true, title: siteConfig.name, statusBarStyle: "black-translucent" },
  openGraph: { title: siteConfig.name, description: siteConfig.description, type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#0d1b38",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Runs before first paint. Turns on "app mode" (native Android-style UI) when the site is
 * launched as an installed PWA, or when forced with ?app=1 (turn off again with ?app=0).
 * In app mode pinch-zoom is disabled, like a real .apk.
 */
const appModeBoot = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get("app");
if(q==="1")localStorage.setItem("md-app-mode","1");if(q==="0")localStorage.removeItem("md-app-mode");
var s=matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||navigator.standalone===true||document.referrer.indexOf("android-app://")===0;
if(s||localStorage.getItem("md-app-mode")==="1"){d.classList.add("app-mode");var m=document.querySelector("meta[name=viewport]");
if(m)m.setAttribute("content","width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover");}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: appModeBoot }} />
      </head>
      <body className="min-h-screen font-sans">
        <AuthProvider>{children}</AuthProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
