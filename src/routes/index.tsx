import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/home/Header";
import { Hero } from "@/components/home/Hero";
import { Categories, Listings } from "@/components/home/Listings";
import { Promo, Ecosystem, HowItWorks, Testimonials, CtaBand } from "@/components/home/Sections";
import { AppDownload, Footer } from "@/components/home/AppFooter";
import { MotionFx } from "@/components/home/MotionFx";
import { ComingSoonProvider } from "@/components/home/ComingSoon";
import { LanguageProvider, languageQueryOptions } from "@/components/home/LanguageProvider";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(languageQueryOptions),
  head: () => ({
    meta: [
      { title: "KisanVault — Buy, Rent & Sell Everything for Your Farm" },
      { name: "description", content: "India's farmer marketplace for tractors, land, crops and farm services. Connect directly with verified farmers near you." },
      { property: "og:title", content: "KisanVault — Everything your farm needs" },
      { property: "og:description", content: "Buy, rent and sell tractors, land, crops and services directly with verified farmers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <ComingSoonProvider>
      <LanguageProvider>
      <MotionFx />
      <Header />
      <main>
        <Hero />
        <Categories />
        <Listings />
        <Promo />
        <Ecosystem />
        <HowItWorks />
        <Testimonials />
        <CtaBand />
        <AppDownload />
      </main>
      <Footer />
      </LanguageProvider>
      </ComingSoonProvider>
    </div>
  );
}
