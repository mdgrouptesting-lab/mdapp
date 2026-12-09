import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { FloatingActions } from "@/components/site/FloatingActions";
import { AppChrome, AppFrame } from "@/components/app/AppChrome";
import { InstallAppPrompt } from "@/components/app/InstallAppPrompt";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* native Android-style chrome — only visible in the installed app (app mode) */}
      <AppChrome />

      {/* website chrome — hidden in app mode */}
      <div className="app:hidden">
        <Navbar />
      </div>

      <AppFrame>
        <main>{children}</main>
      </AppFrame>

      <div className="app:hidden">
        <Footer />
        <FloatingActions />
      </div>
      <InstallAppPrompt />
    </>
  );
}
