import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { PwaRegister } from "@/components/PwaRegister";
import { siteConfig } from "@/lib/config";
import { SiteContentProvider } from "@/components/content/SiteContentProvider";
import { getSiteContent } from "@/lib/content/server";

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

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteContent();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: { default: `${siteConfig.legalName} — Construction & Interior Company in Agartala, Tripura`, template: `%s | ${siteConfig.name}` },
    description: settings.description,
    applicationName: siteConfig.name,
    appleWebApp: { capable: true, title: siteConfig.name, statusBarStyle: "black-translucent" },
    openGraph: { title: siteConfig.legalName, description: settings.description, type: "website", images: [{ url: "/brand/consultancy-banner.jpg", width: 1251, height: 387 }] },
  };
}

export const viewport: Viewport = {
  themeColor: "#0d1b38",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Runs before first paint. Turns on "app mode" (native Android-style UI) only in the web app:
 *  - the site is launched as an installed PWA (standalone / fullscreen, iOS home screen, TWA), or
 *  - it runs inside an Android WebView (e.g. a website-to-APK wrapper), or
 *  - it is forced with ?app=1 (clear with ?app=0).
 * In a normal browser — desktop or mobile — the regular website design is shown.
 * In app mode pinch-zoom is disabled, like a real .apk.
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
var sa=matchMedia("(display-mode: standalone)"),fs=matchMedia("(display-mode: fullscreen)");
var APP="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover",WEB="width=device-width,initial-scale=1,viewport-fit=cover";
var twa=document.referrer.indexOf("android-app://")===0;
try{if(twa)sessionStorage.setItem("md-app-session","1");else twa=sessionStorage.getItem("md-app-session")==="1";}catch(e){}
function on(){return webview||sa.matches||fs.matches||navigator.standalone===true||twa||forced();}
function vp(a){var m=document.querySelector("meta[name=viewport]");if(m)m.setAttribute("content",a?APP:WEB);}
function apply(){var a=on();d.classList.toggle("app-mode",a);vp(a);}
apply();document.addEventListener("DOMContentLoaded",function(){vp(d.classList.contains("app-mode"));});
[sa,fs].forEach(function(m){m.addEventListener?m.addEventListener("change",apply):m.addListener(apply);});
window.__mdAppMode=on;
// React wipes every <html> attribute when it re-renders the page root (e.g. after a hydration mismatch);
// put the app-mode class straight back so app screens don't think they're on the website.
try{new MutationObserver(function(){var a=on();if(d.classList.contains("app-mode")!==a){d.classList.toggle("app-mode",a);vp(a);}}).observe(d,{attributes:true,attributeFilter:["class"]});}catch(e){}
}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent();
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: appModeBoot }} />
      </head>
      <body className="min-h-screen font-sans">
        <SiteContentProvider content={content}>
          <AuthProvider>{children}</AuthProvider>
        </SiteContentProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
