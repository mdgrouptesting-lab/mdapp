import { Hero } from "@/components/site/Hero";
import { AboutPreview, AppSection, ConsultancyBanner, CtaBanner, EnquirySection, LatestPosts, ProcessSection, ServicesGrid, StatsBand, WhyUs } from "@/components/site/HomeSections";
import { TeamCarousel } from "@/components/site/TeamCarousel";
import { AppLanding } from "@/components/app/AppLanding";
import { getPublishedPosts } from "@/lib/posts";

export const revalidate = 300;

export default async function HomePage() {
  const posts = await getPublishedPosts(3);
  return (
    <>
      {/* installed app (app mode): start screen with two big choices */}
      <div className="hidden app:block">
        <AppLanding />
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
