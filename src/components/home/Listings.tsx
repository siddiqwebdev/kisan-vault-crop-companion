import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Tractor, Home, Map, Wheat, Wrench, Beef, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getLatestListings, getCategoryCounts } from "@/lib/market/public.functions";
import { taxonomyQuery } from "@/lib/market/hooks";
import { ListingCardView, EmptyState } from "@/components/market/ui";
import { useLanguage } from "./LanguageProvider";
import tractorImg from "@/assets/tractor.jpg";
import farmhouseImg from "@/assets/farmhouse.jpg";
import landImg from "@/assets/land.jpg";
import wheatImg from "@/assets/wheat.jpg";
import jcbImg from "@/assets/jcb.png";
import fieldBandImg from "@/assets/field-band.jpg";

export const latestQuery = queryOptions({ queryKey: ["latest"], queryFn: () => getLatestListings({ data: { limit: 8 } }), staleTime: 60_000 });
export const countsQuery = queryOptions({ queryKey: ["category-counts"], queryFn: () => getCategoryCounts(), staleTime: 60_000 });

const look: Record<string, { icon: typeof Tractor; labelKey: string; image: string }> = {
  equipment: { icon: Tractor, labelKey: "cat.equipment", image: tractorImg },
  property: { icon: Home, labelKey: "cat.property", image: farmhouseImg },
  land: { icon: Map, labelKey: "cat.land", image: landImg },
  crops: { icon: Wheat, labelKey: "cat.crops", image: wheatImg },
  services: { icon: Wrench, labelKey: "cat.services", image: jcbImg },
  livestock: { icon: Beef, labelKey: "cat.livestock", image: fieldBandImg },
};

const tabs = [
  { key: "list.all", en: "All", type: undefined },
  { key: "nav.buy", en: "For sale", type: "sale" },
  { key: "nav.rent", en: "For rent", type: "rent" },
] as const;

export function Listings() {
  const [tab, setTab] = useState<(typeof tabs)[number]["en"]>("All");
  const { t } = useLanguage();
  const { data: listings } = useSuspenseQuery(latestQuery);
  const current = tabs.find((x) => x.en === tab)!;
  const shown = current.type ? listings.filter((l) => l.listing_type === current.type) : listings;
  return (
    <section id="latest" className="mx-auto max-w-7xl px-5 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-leaf">{t("list.eyebrow")}</p>
          <h2 className="mt-1 font-display text-4xl font-semibold">{t("list.heading")}</h2>
        </div>
        <Link to="/listings" className="flex items-center gap-1 text-sm font-semibold text-primary transition-all hover:gap-2">{t("list.viewall")} <ArrowRight className="h-4 w-4" /></Link>
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((f) => (
          <button key={f.en} onClick={() => setTab(f.en)} className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors", tab === f.en ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary")}>{f.en === "All" ? t(f.key) : f.en}</button>
        ))}
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((l) => <ListingCardView key={l.id} l={l} />)}
      </div>
      {!shown.length && <div className="mt-8"><EmptyState title="No ads here yet">Be the first to post one.</EmptyState></div>}
    </section>
  );
}
