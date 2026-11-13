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

export function Categories() {
  const { t } = useLanguage();
  const { data: tax } = useSuspenseQuery(taxonomyQuery);
  const { data: counts } = useSuspenseQuery(countsQuery);
  return (
    <section id="categories" className="mx-auto max-w-7xl px-5 py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-leaf">{t("cat.eyebrow")}</p>
          <h2 className="mt-1 font-display text-4xl font-semibold">{t("cat.heading")}</h2>
        </div>
        <Link to="/listings" className="flex items-center gap-1 text-sm font-semibold text-primary transition-all hover:gap-2">{t("list.viewall")} <ArrowRight className="h-4 w-4" /></Link>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {tax.categories.map((c) => {
          const lk = look[c.slug];
          const Icon = lk?.icon ?? Wrench;
          const tr = lk ? t(lk.labelKey) : "";
          const label = !tr || tr === lk?.labelKey ? c.name : tr;
          return (
            <Link key={c.id} to="/listings" search={{ cat: c.slug }} className="group relative block aspect-[3/4] overflow-hidden rounded-3xl shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift">
              <img src={lk?.image ?? fieldBandImg} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/40 to-transparent" />
              <span className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-2xl bg-background/25 text-primary-foreground backdrop-blur-md"><Icon className="h-5 w-5" /></span>
              <ArrowUpRight className="absolute right-4 top-4 h-5 w-5 text-primary-foreground opacity-0 transition-all group-hover:opacity-100" />
              <div className="absolute inset-x-4 bottom-4 text-primary-foreground">
                <div className="font-display text-lg font-semibold leading-tight">{label}</div>
                <div className="mt-0.5 text-xs opacity-80">{counts[c.id] ?? 0} {t("cat.listings")}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const tabs = [
  { key: "list.all", en: "All", type: undefined },
  { key: "list.sale", en: "For sale", type: "sale" },
  { key: "list.rent", en: "For rent", type: "rent" },
] as const;

export function Listings() {
  const [tab, setTab] = useState<(typeof tabs)[number]["en"]>("All");
  const { t } = useLanguage();
  const { data: listings } = useSuspenseQuery(latestQuery);
  const current = tabs.find((x) => x.en === tab) ?? tabs[0];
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
          <button key={f.en} onClick={() => setTab(f.en)} className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors", tab === f.en ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary")}>{t(f.key)}</button>
        ))}
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((l) => <ListingCardView key={l.id} l={l} />)}
      </div>
      {!shown.length && <div className="mt-8"><EmptyState title="No ads here yet">Be the first to post one.</EmptyState></div>}
    </section>
  );
}
