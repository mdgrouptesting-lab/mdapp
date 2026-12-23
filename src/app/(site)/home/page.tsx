import type { Metadata } from "next";
import { AppHome } from "@/components/app/AppHome";
import { WebsiteRedirect } from "@/components/app/WebsiteRedirect";
import { getPublishedPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "Home solutions", robots: { index: false } };
export const revalidate = 300;

/** Web app: home-solutions screen (opened from the start screen). Website visitors are sent to "/". */
export default async function AppHomePage() {
  const posts = await getPublishedPosts(3);
  const appPosts = posts.map(({ slug, title, excerpt, coverImage }) => ({ slug, title, excerpt, coverImage }));
  return (
    <>
      <WebsiteRedirect to="/" />
      <div className="hidden app:block">
        <AppHome posts={appPosts} />
      </div>
    </>
  );
}
