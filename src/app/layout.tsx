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
  title: { default: `${siteConfig.legalName} — Construction & Interior Company in Agartala, Tripura`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  appleWebApp: { capable: true, title: siteConfig.name, statusBarStyle: "black-translucent" },
  openGraph: { title: siteConfig.legalName, description: siteConfig.description, type: "website", images: [{ url: "/brand/consultancy-banner.jpg", width: 1251, height: 387 }] },
};

export const viewport: Viewport = {
  themeColor: "#0d1b38",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Runs before first paint. Turns on "app mode" (native Android-style UI) whenever:
 *  - the screen is phone/tablet sized (< 1024px wide), or
 *  - the device is touch-first (phones/tablets in any orientation), or
 *  - the site is launched as an installed PWA, or
 *  - it runs inside an Android WebView (e.g. a website-to-APK wrapper), or
 *  - it is forced on a desktop with ?app=1 (clear with ?app=0).
 * Re-evaluates live on resize / rotation. In app mode pinch-zoom is disabled, like a real .apk.
 */
// NOTE: must survive Android WebView wrappers (website-to-APK converters): DOM storage is often
// disabled there (window.localStorage === null), so every storage access is guarded.
const appModeBoot = `(function(){try{var d=document.documentElement,q=null;
try{q=new URLSearchParams(location.search).get("app");}catch(e){}
function store(){try{return window.localStorage||null;}catch(e){return null;}}
var st=store();
try{if(st&&q==="1")st.setItem("md-app-mode","1");if(st&&q==="0")st.removeItem("md-app-mode");}catch(e){}
function forced(){if(q==="1")return true;try{return !!st&&st.getItem("md-app-mode")==="1";}catch(e){return false;}}
var webview=/; wv\\)|Version\\/[\\d.]+ Chrome\\/[\\d.]+ Mobile/.test(navigator.userAgent)&&/Android/.test(navigator.userAgent);
var small=matchMedia("(max-width: 1023.98px), (hover: none) and (pointer: coarse)"),sa=matchMedia("(display-mode: standalone)"),fs=matchMedia("(display-mode: fullscreen)");
var APP="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover",WEB="width=device-width,initial-scale=1,viewport-fit=cover";
function on(){return webview||small.matches||sa.matches||fs.matches||navigator.standalone===true||document.referrer.indexOf("android-app://")===0||forced();}
function vp(a){var m=document.querySelector("meta[name=viewport]");if(m)m.setAttribute("content",a?APP:WEB);}
function apply(){var a=on();d.classList.toggle("app-mode",a);vp(a);}
apply();document.addEventListener("DOMContentLoaded",function(){vp(d.classList.contains("app-mode"));});
[small,sa,fs].forEach(function(m){m.addEventListener?m.addEventListener("change",apply):m.addListener(apply);});
}catch(e){}})();`;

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
