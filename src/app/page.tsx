import {
  HomeBrandSection,
  HomeFeaturedWork,
  HomeFocusSection,
  HomeHero,
  HomeOfferingsShowcase,
  // HomeRivetSection,
  // HomeServicesPreview,
  HomeTestimonialsSection,
} from "@/features/home";
// import { getServiceBranches } from "@/features/services";
import { getFeaturedProjects } from "@/features/work";

export default async function HomePage() {
  const [featuredProjects] = await Promise.all([
    // getServiceBranches(),
    getFeaturedProjects(),
  ]);

  return (
    <>
      <HomeHero />
      <HomeBrandSection />
      <HomeOfferingsShowcase />
      {/* <HomeRivetSection /> */}
      {/* <HomeServicesPreview branches={branches} /> */}
      <HomeFocusSection />
      <HomeFeaturedWork projects={featuredProjects} />
      <HomeTestimonialsSection />
    </>
  );
}