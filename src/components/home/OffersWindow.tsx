import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Tag, Search, RotateCcw, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOffers, searchOffers } from "@/lib/market/offers.functions";
import { emptyOfferFilters, offerFiltersSchema, type OfferFilters } from "@/lib/market/offers";
import { CategoryFields, SelectField } from "@/components/market/ui";
import { LocationSummary } from "@/components/market/LocationPicker";
import { LazyLoadMore, useProgressiveList } from "@/components/market/LazyLoadMore";
import { useSavedLocation } from "@/lib/market/saved-location";
import { taxonomyQuery } from "@/lib/market/hooks";
import { activeSearchQuery } from "@/lib/kisan-api/search-hooks";
import { legacyLocationTarget } from "@/lib/kisan-api/active-filters";
import { useSession } from "@/lib/use-session";
import { formatPrice } from "@/lib/market/shared";
import { useLanguage } from "./LanguageProvider";

export const offersQuery = queryOptions({ queryKey: ["offers"], queryFn: () => getOffers(), staleTime: 30_000, refetchInterval: 60_000 });
export function OffersWindow() {
  const { data } = useSuspenseQuery(offersQuery);
  const { t } = useLanguage();
  const { user } = useSession();
  const navigate = useNavigate();
  const search = useServerFn(searchOffers);
  const [filters, setFilters] = useState<OfferFilters>(emptyOfferFilters);
  const [results, setResults] = useState<typeof data | null>(null);
  const [busy, setBusy] = useState(false);
  const [savedLoc] = useSavedLocation();
  const { data: taxonomy } = useSuspenseQuery(taxonomyQuery);
  const active = useQuery(activeSearchQuery);
  const loc = legacyLocationTarget(savedLoc, active.data?.locations ?? [], taxonomy.locations);
  const withLoc = { ...filters, country_id: loc.country || null, state_id: loc.state || null, district_id: loc.district || null, town_id: loc.town || null, village_id: loc.village || null };
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("offer-search-draft");
      if (saved) { const parsed = offerFiltersSchema.safeParse(JSON.parse(saved)); if (parsed.success) setFilters(parsed.data); sessionStorage.removeItem("offer-search-draft"); }
    } catch { /* Ignore invalid or unavailable storage. */ }
  }, []);
  useEffect(() => { setResults(null); setError(false); }, [user?.id]);
  const shown = results ?? data;
  const { visibleItems, hasMore, loadMore } = useProgressiveList(shown, 6, 6, results ? `filtered-${shown.length}` : "default");
  return <section id="offers" className="border-y border-border bg-secondary/40 py-16">
    <div className="mx-auto max-w-7xl px-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0"><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary"><Tag className="h-4 w-4 shrink-0" />{t("offers.eyebrow")}</p><h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("offers.heading")}</h2></div>
        <Tag className="h-10 w-10 shrink-0 text-accent" />
      </div>
      <form className="mt-6 border-y border-border py-5" onSubmit={async (e) => {
        e.preventDefault();
        if (!user) {
          try { sessionStorage.setItem("offer-search-draft", JSON.stringify(filters)); } catch { /* Storage is optional. */ }
          navigate({ to: "/auth", search: { redirect: "/offers" } }); return;
        }
        setBusy(true); setError(false);
        try { setResults(await search({ data: withLoc })); } catch { setError(true); } finally { setBusy(false); }
      }}>
        <fieldset disabled={busy} className="min-w-0 space-y-3">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <CategoryFields cat={filters.category_id ?? ""} sub={filters.subcategory_id ?? ""} onChange={(cat, sub) => setFilters({ ...filters, category_id: cat || null, subcategory_id: sub || null })} />
            <SelectField icon={Tag} label={t("offers.type")} value={filters.offer_type === "all" ? "" : filters.offer_type} onChange={(v) => setFilters({ ...filters, offer_type: v === "promotions" || v === "listings" ? v : "all" })} placeholder={t("offers.allTypes")} options={[{ value: "promotions", label: t("offers.promotions") }, { value: "listings", label: t("offers.listings") }]} />
          </div>
          <LocationSummary />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" className="flex-1 sm:flex-none">{busy ? <Loader2 className="animate-spin" /> : user ? <Search /> : <Lock />}{t(busy ? "offers.searching" : "offers.search")}</Button>
            <Button type="button" variant="outline" onClick={() => { setFilters(emptyOfferFilters); setResults(null); setError(false); }}><RotateCcw />{t("offers.reset")}</Button>
            {!user && <p className="w-full text-xs text-muted-foreground">{t("search.signinHint")}</p>}
          </div>
        </fieldset>
      </form>
      <div aria-live="polite" aria-busy={busy}>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{t("offers.searchError")}</p>}
      {results && <p className="mt-4 text-sm text-muted-foreground">{t("offers.results")} · {shown.length}</p>}
      {!shown.length ? <div className="py-12 text-center text-muted-foreground"><Tag className="mx-auto mb-3 h-7 w-7" /><p>{t(results ? "offers.noMatches" : "offers.empty")}</p></div> : <><div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((o) => <article key={o.id} className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="relative aspect-[16/10] bg-secondary">{o.image_url || o.listing?.image ? <img src={o.image_url || o.listing?.image || ""} alt={o.title} loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-primary"><Tag className="h-16 w-16" /></div>}{o.badge && <span className="absolute left-3 top-3 max-w-[calc(100%-24px)] rounded-md bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">{o.badge}</span>}</div>
          <div className="p-5"><p className="text-xs font-semibold text-primary">{t(o.listing_id ? "offers.listings" : "offers.promotions")}</p><h3 className="mt-2 text-xl font-semibold">{o.title}</h3>{o.description && <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{o.description}</p>}{o.listing && <p className="mt-3 font-semibold text-primary">{formatPrice(o.listing.price, o.listing.price_unit)}</p>}{o.ends_at && <p className="mt-3 text-xs text-muted-foreground">{t("offers.until")} {new Date(o.ends_at).toLocaleDateString()}</p>}
            <Button asChild className="mt-5 w-full">{o.listing_id ? <Link to="/listings/$id" params={{ id: o.listing_id }}>{t("offers.view")}<ArrowUpRight /></Link> : <a href={o.link_url} target="_blank" rel="noopener noreferrer">{t("offers.view")}<ArrowUpRight /></a>}</Button>
          </div>
        </article>)}
      </div><LazyLoadMore hasMore={hasMore} onLoadMore={loadMore} label="Load more offers" /></>}
      </div>
    </div>
  </section>;
}