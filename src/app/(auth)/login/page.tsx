import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <AuthShell
      // the website has only admin logins; customers and workers log in inside the app
      title={<><span className="hidden app:inline">Welcome back</span><span className="app:hidden">Admin login</span></>}
      subtitle={<><span className="hidden app:inline">Log in to your MD Group account.</span><span className="app:hidden">For MD Group staff who manage the website.</span></>}
      points={["Website enquiries", "Website pages and services", "Blog posts", "Staff access"]}
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
