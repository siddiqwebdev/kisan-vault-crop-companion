import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { getLatestListings, getCategoryCounts } from "@/lib/market/public.functions";
import { kisanGetCategories } from "@/lib/kisan-api/market.functions";
import { ListingCardView, EmptyState } from "@/components/market/ui";
import { LazyLoadMore, useInView, useProgressiveList } from "@/components/market/LazyLoadMore";
import { useLanguage } from "./LanguageProvider";

export const latestQuery = queryOptions({ queryKey: ["latest"], queryFn: () => getLatestListings({ data: { limit: 8 } }), staleTime: 60_000 });
export const countsQuery = queryOptions({ queryKey: ["category-counts"], queryFn: () => getCategoryCounts(), staleTime: 60_000 });
export const kisanCategoriesQuery = queryOptions({
  queryKey: ["kisan-cats"],
  queryFn: async () => {
    try {
      return await kisanGetCategories();
    } catch {
      return { categories: [], topCategories: [] };
    }
  },
  staleTime: 5 * 60_000,
});

export function Categories() {
  const { t } = useLanguage();
  const { ref, inView } = useInView("400px");
  const { data, isPending } = useQuery({ ...kisanCategoriesQuery, enabled: inView });
  const categories = data?.categories ?? [];
  const { visibleItems, hasMore, loadMore } = useProgressiveList(categories, 6, 6);
  const countsById = new Map<number, { total: number; buy: number; rent: number }>();
  for (const tc of data?.topCategories ?? []) {
    const cur = countsById.get(tc.Service_UID) ?? { total: 0, buy: 0, rent: 0 };
    cur.total += tc.Posts_Count;
    if (tc.Post_Type === "R") cur.rent += tc.Posts_Count;
    else cur.buy += tc.Posts_Count;
    countsById.set(tc.Service_UID, cur);
  }
  return (
    <section id="categories" ref={ref} className="mx-auto max-w-7xl px-5 py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-leaf">{t("cat.eyebrow")}</p>
          <h2 className="mt-1 font-display text-4xl font-semibold">{t("cat.heading")}</h2>
        </div>
        <Link to="/live-market" search={{ type: "B" }} className="flex items-center gap-1 text-sm font-semibold text-primary transition-all hover:gap-2">{t("list.viewall")} <ArrowRight className="h-4 w-4" /></Link>
      </div>
      <div data-no-fx className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {(!inView || isPending) && !visibleItems.length ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="flex flex-col items-center rounded-3xl border border-border bg-card p-4">
              <div className="h-24 w-24 animate-pulse rounded-2xl bg-muted" />
              <div className="mt-3 h-4 w-20 animate-pulse rounded bg-muted" />
              <div className="mt-1.5 h-3 w-14 animate-pulse rounded bg-muted" />
            </div>
          ))
        ) : visibleItems.map((c) => {
          const stat = countsById.get(c.code);
          const preferredType: "B" | "R" =
            c.postType?.toLowerCase() === "rent" || (stat && stat.rent > stat.buy) ? "R" : "B";
          return (
            <Link
              key={c.code}
              to="/live-market"
              search={{ type: preferredType, cat: c.code }}
              className="group relative flex flex-col items-center justify-between rounded-3xl border border-border bg-card p-4 text-center shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift"
            >
              <ArrowUpRight className="absolute right-3 top-3 h-4 w-4 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-muted/60 p-3 transition-transform duration-300 group-hover:scale-105">
                {c.image ? (
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Tag className="h-8 w-8 text-primary/60" />
                )}
              </div>
              <div className="mt-3 w-full">
                <div className="font-display text-sm font-semibold leading-snug text-foreground">{c.name}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  {stat && stat.total > 0 ? `${stat.total} ${t("cat.listings")}` : "Explore live"}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      <LazyLoadMore hasMore={hasMore} onLoadMore={loadMore} label="Load more categories" />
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
  const { ref, inView } = useInView("400px");
  const { data: listings = [], isPending } = useQuery({ ...latestQuery, enabled: inView });
  const current = tabs.find((x) => x.en === tab) ?? tabs[0];
  const shown = current.type ? listings.filter((l) => l.listing_type === current.type) : listings;
  const { visibleItems, hasMore, loadMore } = useProgressiveList(shown, 4, 4, tab);
  return (
    <section id="latest" ref={ref} className="mx-auto max-w-7xl px-5 pb-20">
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
        {(!inView || isPending) && !visibleItems.length ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="overflow-hidden rounded-3xl border border-border bg-card">
              <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
              <div className="space-y-2 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))
        ) : visibleItems.map((l) => <ListingCardView key={l.id} l={l} />)}
      </div>
      <LazyLoadMore hasMore={hasMore} onLoadMore={loadMore} label="Load more ads" />
      {inView && !isPending && !shown.length && <div className="mt-8"><EmptyState title="No ads here yet">Be the first to post one.</EmptyState></div>}
    </section>
  );
}
