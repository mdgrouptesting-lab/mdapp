import { Hero } from "@/components/site/Hero";
import { AboutPreview, AppSection, ConsultancyBanner, CtaBanner, EnquirySection, LatestPosts, ProcessSection, ServicesGrid, StatsBand, WhyUs } from "@/components/site/HomeSections";
import { TeamCarousel } from "@/components/site/TeamCarousel";
import { AppHome } from "@/components/app/AppHome";
import { getPublishedPosts } from "@/lib/posts";

export const revalidate = 300;

export default async function HomePage() {
  const posts = await getPublishedPosts(3);
  const appPosts = posts.map(({ slug, title, excerpt, coverImage }) => ({ slug, title, excerpt, coverImage }));
  return (
    <>
      {/* installed app (app mode): native home screen */}
      <div className="hidden app:block">
        <AppHome posts={appPosts} />
      </div>

      {/* website */}
      <div className="app:hidden">
        <Hero />
        <TeamCarousel />
        <ServicesGrid />
        <StatsBand />
        <ConsultancyBanner />
        <AboutPreview />
        <ProcessSection />
        <AppSection />
        <WhyUs />
        <LatestPosts posts={posts} />
        <EnquirySection />
        <CtaBanner />
      </div>
    </>
  );
}
