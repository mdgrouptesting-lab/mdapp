"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { ArrowLeft, CalendarCheck, CreditCard, HardHat, Inbox, KeyRound, LayoutGrid, LogOut, Smartphone, TriangleAlert, Users } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAuth } from "@/components/auth/AuthProvider";
import { isAppMode } from "@/lib/appMode";
import { fbPwaAdminAuth, firebaseConfigured, setPwaAdminIsMain } from "@/lib/firebase";
import { cn } from "@/lib/utils";

export type PwaStats = { requests: number; bookings: number; problems: number; workers: number; pendingWorkers: number; customers: number };
type Session = { me: { uid: string; name: string; email: string; main: boolean }; stats: PwaStats };

const SessionContext = createContext<Session | null>(null);
export const usePwaAdmin = () => useContext(SessionContext)!;

const nav = [
  { href: "/pwa-admin", label: "Overview", Icon: LayoutGrid },
  { href: "/pwa-admin/requests", label: "Requests", Icon: Inbox },
  { href: "/pwa-admin/bookings", label: "Bookings", Icon: CalendarCheck },
  { href: "/pwa-admin/problems", label: "Problems", Icon: TriangleAlert },
  { href: "/pwa-admin/workers", label: "Workers", Icon: HardHat },
  { href: "/pwa-admin/customers", label: "Customers", Icon: Users },
  { href: "/pwa-admin/payments", label: "Payments", Icon: CreditCard },
];
const mainAdminNav = [...nav, { href: "/pwa-admin/logins", label: "Logins", Icon: KeyRound }];

/**
 * The PWA's own admin panel: own look, own logins, own session.
 * On the website a main admin can switch to it and keeps the main admin's sidebar; only the menu changes.
 */
export function PwaAdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user: siteUser, profile, loading } = useAuth();
  const [website, setWebsite] = useState<boolean | null>(() => (profile ? !isAppMode() : null)); // known at once when coming from the main admin
  const [own, setOwn] = useState<User | null | undefined>(undefined);
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState("");
  useEffect(() => setWebsite(!isAppMode()), []);

  // in the app only a PWA admin login counts; on the website a signed-in main admin comes straight in
  const main = website && !loading && profile?.role === "admin" ? siteUser : null;
  const user = website === null || (website && loading) ? undefined : (main ?? own);
  const isMain = Boolean(main);

  useEffect(() => {
    if (!firebaseConfigured) return setOwn(null);
    return onAuthStateChanged(fbPwaAdminAuth(), setOwn);
  }, []);

  const open = useCallback(async (u: User, viaMain: boolean) => {
    setError("");
    setPwaAdminIsMain(viaMain);
    try {
      const res = await fetch(`/api/pwa-admin/me${viaMain ? "" : "?own=1"}`, { headers: { Authorization: `Bearer ${await u.getIdToken()}` } });
      const data = await res.json().catch(() => ({}));
      if (res.ok) return setSession(data);
      setError(data.error || "Could not open the PWA admin");
      if (!viaMain && (res.status === 401 || res.status === 403)) await signOut(fbPwaAdminAuth());
    } catch {
      setError("No internet connection. Please try again.");
    }
  }, []);
  // also refreshes the numbers when moving between screens
  useEffect(() => {
    if (user) void open(user, isMain);
  }, [user, isMain, open, pathname]);

  if (user === null) return <Login error={error} />;
  const ready = user && session?.me.uid === user.uid ? session : null;
  if (user && isMain)
    return (
      <AdminShell appNav={mainAdminNav}>
        {ready ? (
          <SessionContext.Provider value={ready}>{children}</SessionContext.Provider>
        ) : error ? (
          <div className="space-y-4">
            <Alert type="error">{error}</Alert>
            <button onClick={() => open(user, true)} className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white">
              Try again
            </button>
          </div>
        ) : (
          <div className="grid place-items-center py-24">
            <Spinner className="h-8 w-8 text-brand-500" />
          </div>
        )}
      </AdminShell>
    );
  if (!ready)
    return (
      <div className="grid min-h-screen place-items-center bg-teal-950 p-6 text-center text-white">
        {error && user ? (
          <div>
            <p>{error}</p>
            <button onClick={() => open(user, false)} className="mt-4 rounded-full bg-teal-500 px-5 py-2 text-sm font-semibold">
              Try again
            </button>
          </div>
        ) : (
          <Spinner className="h-8 w-8 text-teal-300" />
        )}
      </div>
    );

  return (
    <SessionContext.Provider value={ready}>
      <div className="min-h-screen bg-[#eef6f5] pb-24 md:pb-10">
        <header className="sticky top-0 z-40 bg-teal-900 pt-[var(--safe-top,0px)] text-white">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-teal-500">
              <Smartphone className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-tight">PWA Admin</p>
              <p className="truncate text-xs text-teal-200">{ready.me.email}</p>
            </div>
            <Link href="/" className="rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold">
              Open app
            </Link>
            <button onClick={() => signOut(fbPwaAdminAuth())} aria-label="Log out" className="grid h-10 w-10 place-items-center rounded-full bg-white/10">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>
        {/* bottom bar on phones, pill tabs on larger screens */}
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 border-t border-teal-100 bg-white pb-[var(--safe-bottom,0px)] md:static md:mx-auto md:flex md:max-w-6xl md:gap-2 md:border-0 md:bg-transparent md:px-4 md:pt-5">
          {nav.map(({ href, label, Icon }) => {
            const on = href === "/pwa-admin" ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex min-w-0 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold md:flex-row md:gap-2 md:rounded-full md:px-4 md:text-sm",
                  on ? "text-teal-700 md:bg-teal-700 md:text-white" : "text-navy-500 md:bg-white",
                )}
              >
                <Icon className="h-5 w-5 md:h-4 md:w-4" /> <span className="max-w-full truncate">{label}</span>
              </Link>
            );
          })}
        </nav>
        <main className="mx-auto max-w-6xl p-4 md:py-6">{children}</main>
      </div>
    </SessionContext.Provider>
  );
}

function Login({ error }: { error: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await signInWithEmailAndPassword(fbPwaAdminAuth(), email.trim(), password);
    } catch (err) {
      const offline = (err as { code?: string })?.code === "auth/network-request-failed";
      setMsg({ type: "error", text: offline ? "No internet connection. Please try again." : "Incorrect email or password." });
      setBusy(false);
    }
  }

  async function reset() {
    if (!email.trim()) return setMsg({ type: "error", text: "Enter your email above first." });
    try {
      await sendPasswordResetEmail(fbPwaAdminAuth(), email.trim());
      setMsg({ type: "success", text: "Password reset link sent to your email." });
    } catch {
      setMsg({ type: "error", text: "Could not send the reset email. Check the address." });
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-teal-950 to-teal-800 p-5">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-[28px] bg-white p-6 shadow-2xl">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-teal-600 text-white">
          <Smartphone className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-navy-900">PWA Admin</h1>
          <p className="mt-1 text-sm text-navy-500">Log in with your PWA admin email and password.</p>
        </div>
        <div>
          <label className="label" htmlFor="pwa-admin-email">Email</label>
          <input id="pwa-admin-email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
        </div>
        <div>
          <label className="label" htmlFor="pwa-admin-password">Password</label>
          <input id="pwa-admin-password" className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </div>
        {msg ? <Alert type={msg.type}>{msg.text}</Alert> : error && <Alert type="error">{error}</Alert>}
        <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-700 py-3.5 font-semibold text-white disabled:opacity-60">
          {busy && <Spinner />} Log in
        </button>
        <button type="button" onClick={reset} className="w-full text-center text-xs font-semibold text-teal-700">
          Forgot password?
        </button>
      </form>
      <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-100">
        <ArrowLeft className="h-4 w-4" /> Back to the app
      </Link>
    </div>
  );
}
