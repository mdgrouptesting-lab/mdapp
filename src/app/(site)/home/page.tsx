import type { Metadata } from "next";
import { HomeSolutions } from "@/components/app/HomeSolutions";
import { WebsiteRedirect } from "@/components/app/WebsiteRedirect";

export const metadata: Metadata = { title: "Home solutions", robots: { index: false } };

/** Web app: "Need help with home solutions" screen. Website visitors are sent to "/". */
export default function HomeSolutionsPage() {
  return (
    <>
      <WebsiteRedirect to="/" />
      <div className="hidden app:block">
        <HomeSolutions />
      </div>
    </>
  );
}
