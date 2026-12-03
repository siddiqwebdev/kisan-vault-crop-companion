import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/home/Header";
import { Hero } from "@/components/home/Hero";
import { Categories, Listings, latestQuery, countsQuery, kisanCategoriesQuery } from "@/components/home/Listings";
import { Promo, Ecosystem, HowItWorks, Testimonials, CtaBand } from "@/components/home/Sections";
import { Footer } from "@/components/home/AppFooter";
import { MotionFx } from "@/components/home/MotionFx";
import { taxonomyQuery } from "@/lib/market/hooks";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    // Stream below-the-fold data instead of blocking the initial hero render.
    void context.queryClient.prefetchQuery(latestQuery);
    void context.queryClient.prefetchQuery(countsQuery);
    void context.queryClient.prefetchQuery(kisanCategoriesQuery);
    await context.queryClient.ensureQueryData(taxonomyQuery);
  },
  head: () => ({
    meta: [
      { title: "Kisan Vault — Buy, Rent & Sell Everything for Your Farm" },
      { name: "description", content: "India's farmer marketplace for tractors, land, crops and farm services. Connect directly with farmers near you." },
      { property: "og:title", content: "Kisan Vault — Everything your farm needs" },
      { property: "og:description", content: "Buy, rent and sell tractors, land, crops and services directly with farmers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <MotionFx />
      <Header overlay />
      <main>
        <Hero />
        <Categories />
        <Listings />
        <Promo />
        <Ecosystem />
        <HowItWorks />
        <Testimonials />
        <CtaBand />
      </main>
      <Footer />
    </div>
  );
}
