import { usePathname } from "expo-router";
import { ArrowLeft, CalendarCheck, CalendarDays, House, Inbox, LayoutDashboard, LayoutGrid, Newspaper, Phone, UserRound, type LucideIcon } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { siteConfig } from "@/lib/config";
import { back, goTab, replace } from "@/lib/nav";
import { tradeBySlug } from "@/lib/trades";
import { tw } from "@/lib/tw";
import { useAuth } from "./AuthProvider";
import { useSiteInfo } from "./ContentProvider";
import { Ic, LogoMark, openUrl, T, Tap } from "./ui";

type Destination = { href: string; label: string; Icon: LucideIcon; match: (p: string) => boolean };

/** Workers get their own app: only their dashboard, requests, calendar and profile. */
const workerDestinations: Destination[] = [
  { href: "/dashboard/worker", label: "Dashboard", Icon: LayoutDashboard, match: (p) => p === "/dashboard/worker" || p === "/dashboard" },
  { href: "/dashboard/worker/requests", label: "Requests", Icon: Inbox, match: (p) => p.startsWith("/dashboard/worker/requests") },
  { href: "/dashboard/worker/calendar", label: "Calendar", Icon: CalendarDays, match: (p) => p.startsWith("/dashboard/worker/calendar") },
  { href: "/dashboard/profile", label: "Profile", Icon: UserRound, match: (p) => p.startsWith("/dashboard/profile") },
];

const under = (p: string, roots: string[]) => roots.some((r) => p === r || p.startsWith(`${r}/`));
/** customer screens a worker must not see, and worker screens a customer must not see */
const customerOnly = ["/home", "/booking", "/services", "/register", "/dashboard/client"];
const workerOnly = ["/dashboard/worker", "/register"];

/** A worker and a customer are two separate sides — never mixed. */
export function useRoleGuard() {
  const { profile } = useAuth();
  const pathname = usePathname();
  const role = profile?.role;
  useEffect(() => {
    if (role === "worker" && (pathname === "/" || under(pathname, customerOnly))) replace("/dashboard/worker");
    else if (role === "client" && (pathname === "/" || under(pathname, workerOnly))) replace("/home");
  }, [role, pathname]);
}

function useDestinations(): Destination[] {
  const { profile } = useAuth();
  if (profile?.role === "worker") return workerDestinations;
  return [
    { href: "/home", label: "Home", Icon: House, match: (p) => p.startsWith("/home") },
    { href: "/services", label: "Services", Icon: LayoutGrid, match: (p) => p.startsWith("/services") },
    { href: "/booking", label: "Book", Icon: CalendarCheck, match: (p) => p.startsWith("/booking") },
    { href: "/blog", label: "Updates", Icon: Newspaper, match: (p) => p.startsWith("/blog") },
    { href: accountHref(profile?.role), label: "Account", Icon: UserRound, match: (p) => under(p, ["/dashboard", "/login", "/register", "/admin"]) },
  ];
}
const accountHref = (role?: string) => (role === "admin" ? "/admin" : role === "worker" ? "/dashboard/profile" : role === "client" ? "/dashboard/client" : "/login");

const exactTitles: Record<string, string> = {
  "/home": "Home solutions",
  "/home/request": "Service request",
  "/home/book": "Book a worker",
  "/services": "Services",
  "/booking": "Book a site visit",
  "/blog": "Updates",
  "/login": "Sign in",
  "/register/client": "Create account",
  "/register/worker": "Join as worker",
  "/dashboard": "My account",
  "/dashboard/client": "My requests",
  "/dashboard/client/new-request": "Report a problem",
  "/dashboard/worker": "Dashboard",
  "/dashboard/worker/requests": "Job requests",
  "/dashboard/worker/calendar": "My calendar",
  "/dashboard/profile": "Profile",
  "/admin": "Admin",
};
/** Screens that are a top-level destination show the app logo instead of a back arrow. */
const rootScreens = new Set(["/home", "/services", "/booking", "/blog", "/login", "/dashboard", "/dashboard/client", "/dashboard/worker", "/dashboard/worker/requests", "/dashboard/worker/calendar", "/dashboard/profile", "/admin"]);

function titleFor(p: string) {
  if (exactTitles[p]) return exactTitles[p];
  const trade = tradeBySlug(p.match(/^\/home\/([^/]+)$/)?.[1] ?? "");
  if (trade) return `Find a ${trade.title}`;
  return p.startsWith("/blog/") ? "Article" : siteConfig.name;
}

const onNavy = "rgba(255,255,255,.2)";

/** Top app bar (Material 3 small). */
export function TopBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { profile } = useAuth();
  const info = useSiteInfo();
  const initial = profile?.name?.trim().charAt(0).toUpperCase();
  return (
    <View style={[tw`bg-navy-900`, { paddingTop: insets.top, zIndex: 10, boxShadow: "0 2px 6px rgba(0,0,0,.28)" }]}>
      <View style={[tw`h-16 flex-row items-center`, { gap: 4, paddingLeft: Math.max(4, insets.left), paddingRight: Math.max(4, insets.right) }]}>
        {rootScreens.has(pathname) ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${siteConfig.name} home`}
            onPress={() => goTab(profile?.role === "worker" ? "/dashboard/worker" : profile?.role === "client" ? "/home" : "/", pathname)}
            style={tw`h-12 w-12 items-center justify-center`}
          >
            <LogoMark size={32} />
          </Pressable>
        ) : (
          <Tap ripple={onNavy} accessibilityLabel="Back" onPress={() => back(pathname.split("/").slice(0, -1).join("/") || "/")} s="h-12 w-12 items-center justify-center rounded-full">
            <Ic i={ArrowLeft} size={24} c="#fff" />
          </Tap>
        )}
        <T accessibilityRole="header" numberOfLines={1} s="flex-1 pl-1 text-[22px] leading-7 text-white">
          {titleFor(pathname)}
        </T>
        <Tap ripple={onNavy} accessibilityLabel="Call us" onPress={() => info.phoneHref && openUrl(info.phoneHref)} s="h-12 w-12 items-center justify-center rounded-full">
          <Ic i={Phone} size={22} c="#fff" />
        </Tap>
        <Tap ripple={onNavy} accessibilityLabel="Account" onPress={() => goTab(accountHref(profile?.role), pathname)} s="h-12 w-12 items-center justify-center rounded-full">
          <View style={tw`h-8 w-8 items-center justify-center rounded-full bg-brand-500`}>{initial ? <T s="text-sm font-medium text-white">{initial}</T> : <Ic i={UserRound} size={18} c="#fff" />}</View>
        </Tap>
      </View>
    </View>
  );
}

/** Bottom navigation bar on phones, navigation rail on tablets. */
export function MainNav({ rail = false }: { rail?: boolean }) {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const items = useDestinations().map(({ href, label, Icon, match }) => {
    const active = match(pathname);
    return (
      <Pressable
        key={label}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: active }}
        onPress={() => goTab(href, pathname)}
        style={[tw`items-center justify-center`, rail ? { width: "100%" } : { flex: 1, height: 80, minWidth: 0 }, { gap: 4 }]}
      >
        <View style={tw.style("h-8 items-center justify-center rounded-full", rail ? "w-14" : "w-16", active && "bg-brand-200")}>
          <Ic i={Icon} size={24} c={active ? "brand-900" : "navy-600"} w={active ? 2.4 : 1.9} />
        </View>
        <T numberOfLines={1} s={`px-1 text-xs leading-4 ${active ? "font-bold text-navy-900" : "font-medium text-navy-600"}`}>
          {label}
        </T>
      </Pressable>
    );
  });
  return rail ? (
    <View accessibilityRole="tablist" style={[tw`items-center border-r border-navy-100 bg-[#eef2fa] pt-4`, { gap: 12, width: 80 + insets.left, paddingLeft: insets.left }]}>
      {items}
    </View>
  ) : (
    <View accessibilityRole="tablist" style={[tw`flex-row border-t border-navy-100 bg-[#eef2fa]`, { paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }]}>
      {items}
    </View>
  );
}
