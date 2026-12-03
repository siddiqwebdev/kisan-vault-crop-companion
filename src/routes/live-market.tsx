import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Loader2, MapPin, Phone, Search, Tag } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/market/ui";
import { LazyLoadMore } from "@/components/market/LazyLoadMore";
import { kisanGetPosts } from "@/lib/kisan-api/market.functions";
import { kisanToggleWishlist } from "@/lib/kisan-api/account.functions";
import { useKisanSession } from "@/lib/kisan-api/session";
import { activeSearchQuery } from "@/lib/kisan-api/search-hooks";
import { activeFacetIds, apiLocationId, numericLocationId } from "@/lib/kisan-api/active-filters";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/live-market")({
  validateSearch: (s: Record<string, unknown>): { type: "B" | "R"; cat?: number; sub?: number; q?: string; country?: number; state?: number; district?: number; city?: number; village?: number } => {
    const cat = Number(s["cat"] ?? 0) || 0;
    const sub = Number(s["sub"] ?? 0) || 0;
    const q = typeof s["q"] === "string" ? s["q"] : "";
    return {
      type: s["type"] === "R" ? "R" : "B",
      ...(cat > 0 ? { cat } : {}),
      ...(sub > 0 ? { sub } : {}),
      ...(q ? { q } : {}),
      ...Object.fromEntries(["country", "state", "district", "city", "village"].flatMap((key) => Number(s[key]) > 0 ? [[key, Number(s[key])]] : [])),
    };
  },
  head: () => ({
    meta: [
      { title: "Live Kisan Vault Marketplace — Buy & Rent | Kisan Vault" },
      { name: "description", content: "Browse live farm equipment, land, crops, and services directly from Kisan Vault." },
      { property: "og:title", content: "Live Kisan Vault Marketplace" },
      { property: "og:description", content: "Live Buy and Rent listings from farmers across India." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LiveMarketPage,
});

function LiveMarketPage() {
  const initial = Route.useSearch();
  const kisanUser = useKisanSession();
  const qc = useQueryClient();
  const [postType, setPostType] = useState<"B" | "R">(initial.type);
  const [categoryId, setCategoryId] = useState<number>(initial.cat ?? 0);
  const [subCategoryId, setSubCategoryId] = useState<number>(initial.sub ?? 0);
  const [stateId, setStateId] = useState<number>(initial.state ?? 0);
  const [districtId, setDistrictId] = useState<number>(initial.district ?? 0);
  const [cityId, setCityId] = useState<number>(initial.city ?? 0);
  const [locationId, setLocationId] = useState<number>(initial.village ?? 0);
  const [search, setSearch] = useState(initial.q ?? "");
  const [querySearch, setQuerySearch] = useState(initial.q ?? "");

  useEffect(() => {
    const timer = setTimeout(() => setQuerySearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPostType(initial.type);
    setCategoryId(initial.cat ?? 0);
    setSubCategoryId(initial.sub ?? 0);
    setStateId(initial.state ?? 0);
    setDistrictId(initial.district ?? 0);
    setCityId(initial.city ?? 0);
    setLocationId(initial.village ?? 0);
    setSearch(initial.q ?? "");
  }, [initial.type, initial.cat, initial.sub, initial.state, initial.district, initial.city, initial.village, initial.q]);

  const active = useQuery(activeSearchQuery);
  const target = { country: initial.country ?? 0, category: categoryId, subcategory: subCategoryId, state: stateId, district: districtId, town: cityId, village: locationId };
  const ids = (facet: keyof typeof target) => active.data ? activeFacetIds(active.data, facet, postType, target) : new Set<number>();
  const categories = (active.data?.categories ?? []).filter((c) => ids("category").has(c.code));
  const subcategories = (active.data?.subcategories ?? []).filter((c) => c.parentCode === categoryId && ids("subcategory").has(c.code));
  const locations = (level: "state" | "district" | "town" | "village", parent: number) => (active.data?.locations ?? [])
    .filter((l) => l.level === level && (!parent || l.parent_id === apiLocationId(parent)) && ids(level).has(numericLocationId(l.id)))
    .map((l) => ({ code: numericLocationId(l.id), name: l.name }));
  const validKey = JSON.stringify([...ids("category"), "sub", ...ids("subcategory"), "state", ...ids("state"), "district", ...ids("district"), "town", ...ids("town"), "village", ...ids("village")]);
  useEffect(() => {
    if (!active.data) return;
    if (categoryId && !ids("category").has(categoryId)) { setCategoryId(0); setSubCategoryId(0); }
    else if (subCategoryId && !ids("subcategory").has(subCategoryId)) setSubCategoryId(0);
    if (stateId && !ids("state").has(stateId)) { setStateId(0); setDistrictId(0); setCityId(0); setLocationId(0); }
    else if (districtId && !ids("district").has(districtId)) { setDistrictId(0); setCityId(0); setLocationId(0); }
    else if (cityId && !ids("town").has(cityId)) { setCityId(0); setLocationId(0); }
    else if (locationId && !ids("village").has(locationId)) setLocationId(0);
  }, [active.data, postType, categoryId, subCategoryId, stateId, districtId, cityId, locationId, validKey]);

  const posts = useInfiniteQuery({
    queryKey: ["kisan-posts", postType, categoryId, subCategoryId, initial.country ?? 0, stateId, districtId, cityId, locationId, querySearch, kisanUser?.Cust_UID ?? 0],
    initialPageParam: { cursor: 0, offset: 0 },
    retry: 0,
    staleTime: 60_000,
    queryFn: ({ pageParam }) =>
      kisanGetPosts({
        data: {
          customerId: kisanUser?.Cust_UID ?? 0,
          postType,
          categoryId,
          subCategoryId,
          countryId: initial.country ?? 0,
          stateId,
          districtId,
          cityId,
          locationId,
          budget: 0,
          search: querySearch,
          maxRecordId: pageParam.cursor,
          offset: pageParam.offset,
          pageSize: 12,
        },
      }),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? { cursor: lastPage.nextCursor, offset: lastPage.nextOffset } : undefined,
  });

  const seenIds = new Set<number>();
  const visiblePosts = (posts.data?.pages ?? []).flatMap((page) => page.items).filter((p) => {
    if (seenIds.has(p.id)) return false;
    seenIds.add(p.id);
    return true;
  });

  const wishlistMut = useMutation({
    mutationFn: (p: { postId: number; add: boolean }) => {
      if (!kisanUser) throw new Error("Please sign in to save items.");
      return kisanToggleWishlist({ data: { customerId: kisanUser.Cust_UID, postId: p.postId, add: p.add } });
    },
    onSuccess: (res) => {
      toast.success(res.message || "Wishlist updated");
      qc.invalidateQueries({ queryKey: ["kisan-posts"] });
      qc.invalidateQueries({ queryKey: ["kisan-wishlist"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const selCls = "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-50";

  return (
    <PageShell eyebrow="Live Marketplace" title="Kisan Vault Live Listings" intro="Real-time Buy & Rent listings directly from the Kisan Vault network.">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-muted p-1">
              {(["B", "R"] as const).map((m) => (
                <button key={m} type="button" onClick={() => { setPostType(m); setCategoryId(0); setSubCategoryId(0); setStateId(0); setDistrictId(0); setCityId(0); setLocationId(0); }} className={cn("rounded-lg px-5 py-2 text-sm font-semibold transition-colors", postType === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                  {m === "B" ? "Buy" : "Rent"}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter by keyword or sub-category..." className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary" />
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <select aria-label="Category" className={selCls} value={categoryId} onChange={(e) => { setCategoryId(Number(e.target.value)); setSubCategoryId(0); }}>
              <option value={0}>All categories</option>
              {categories.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
            <select aria-label="Sub category" className={selCls} value={subCategoryId} disabled={!categoryId} onChange={(e) => setSubCategoryId(Number(e.target.value))}>
              <option value={0}>All sub-categories</option>
              {subcategories.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
            </select>
            <select aria-label="State" className={selCls} value={stateId} onChange={(e) => { setStateId(Number(e.target.value)); setDistrictId(0); setCityId(0); setLocationId(0); }}>
              <option value={0}>All states</option>
              {locations("state", initial.country ?? 0).map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
            </select>
            <select aria-label="District" className={selCls} value={districtId} disabled={!stateId} onChange={(e) => { setDistrictId(Number(e.target.value)); setCityId(0); setLocationId(0); }}>
              <option value={0}>All districts</option>
              {locations("district", stateId).map((d) => <option key={d.code} value={d.code}>{d.name}</option>)}
            </select>
            <select aria-label="Mandal / Town" className={selCls} value={cityId} disabled={!districtId} onChange={(e) => { setCityId(Number(e.target.value)); setLocationId(0); }}>
              <option value={0}>All mandals / towns</option>
              {locations("town", districtId).map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
            <select aria-label="Village" className={selCls} value={locationId} disabled={!cityId} onChange={(e) => setLocationId(Number(e.target.value))}>
              <option value={0}>All villages</option>
              {locations("village", cityId).map((v) => <option key={v.code} value={v.code}>{v.name}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-8">
          {posts.isPending ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
          ) : posts.isError ? (
            <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
              <p className="font-medium">Could not load live listings right now.</p>
              <p className="mt-1 text-xs opacity-90">{posts.error instanceof Error ? posts.error.message : "Please try again."}</p>
              <button type="button" onClick={() => { posts.refetch(); active.refetch(); }} className="mt-3 rounded-lg bg-destructive px-3.5 py-1.5 text-xs font-semibold text-destructive-foreground">Retry</button>
            </div>
          ) : !visiblePosts.length ? (
            <p className="rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">No listings match these filters yet.</p>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visiblePosts.map((p) => (
                  <article key={p.id} className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                      {p.images[0] ? (
                        <img src={p.images[0]} alt={p.subServiceName || p.serviceName} loading="lazy" decoding="async" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                      ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground"><Tag className="h-10 w-10 opacity-40" /></div>
                      )}
                      <span className="absolute left-3 top-3 rounded-full bg-forest/90 px-3 py-1 text-xs font-semibold text-forest-foreground">
                        {p.postType === "R" ? "For rent" : "For sale"}
                      </span>
                      <button
                        type="button"
                        aria-label={p.wishlist ? "Remove from wishlist" : "Save to wishlist"}
                        onClick={() => {
                          if (!kisanUser) { toast.info("Sign in with Mobile & PIN to save items to your wishlist."); return; }
                          wishlistMut.mutate({ postId: p.id, add: !p.wishlist });
                        }}
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-transform hover:scale-105"
                      >
                        <Heart className={cn("h-4 w-4", p.wishlist && "fill-destructive text-destructive")} />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary">{p.serviceName}{p.subServiceName ? ` · ${p.subServiceName}` : ""}</p>
                      <h2 className="mt-1 line-clamp-2 text-lg font-semibold text-foreground">{p.shortDesc || p.subServiceName || p.serviceName}</h2>
                      <p className="mt-2 text-lg font-bold text-primary">
                        {p.callForPrice || !p.unitPrice ? "Call for price" : `₹${p.unitPrice.toLocaleString("en-IN")}${p.qtyType ? ` / ${p.qtyType}` : ""}`}
                      </p>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{[p.locationName, p.cityName].filter(Boolean).join(", ") || p.farmLocation || "India"}</span>
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4 mt-4">
                        <Link to="/live-post/$id" params={{ id: String(p.id) }} className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-forest">
                          View details
                        </Link>
                        {p.mobile && (
                          <a href={`tel:${p.mobile}`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                            <Phone className="h-3.5 w-3.5" /> Call
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <LazyLoadMore
                hasMore={Boolean(posts.hasNextPage)}
                isLoading={posts.isFetchingNextPage}
                onLoadMore={() => { void posts.fetchNextPage(); }}
                label="Load more listings"
              />
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}