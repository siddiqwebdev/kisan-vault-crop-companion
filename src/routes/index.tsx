import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/home/Header";
import { Hero } from "@/components/home/Hero";
import { Categories, Listings, latestQuery, countsQuery } from "@/components/home/Listings";
import { Promo, Ecosystem, HowItWorks, Testimonials, CtaBand } from "@/components/home/Sections";
import { Footer } from "@/components/home/AppFooter";
import { MotionFx } from "@/components/home/MotionFx";
import { taxonomyQuery } from "@/lib/market/hooks";
import { OffersWindow, offersQuery } from "@/components/home/OffersWindow";

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(taxonomyQuery),
      context.queryClient.ensureQueryData(latestQuery),
      context.queryClient.ensureQueryData(countsQuery),
      context.queryClient.ensureQueryData(offersQuery),
    ]),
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
        <OffersWindow />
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
