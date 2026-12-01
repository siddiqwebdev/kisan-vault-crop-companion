import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { keepPreviousData, queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Lock, Search, SlidersHorizontal, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { PageShell, ListingCardView, EmptyState, CategoryFields, LocationFields, type LocValue } from "@/components/market/ui";
import { taxonomyQuery } from "@/lib/market/hooks";
import { getActiveListingTargets } from "@/lib/market/public.functions";
import { searchListings } from "@/lib/market/user.functions";
import { useSession } from "@/lib/use-session";
import { PAGE_SIZE, SORTS } from "@/lib/market/shared";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  type: z.enum(["sale", "rent"]).optional().catch(undefined),
  cat: z.string().max(60).optional().catch(undefined),
  sub: z.string().max(60).optional().catch(undefined),
  country: z.string().uuid().optional().catch(undefined),
  state: z.string().uuid().optional().catch(undefined),
  district: z.string().uuid().optional().catch(undefined),
  town: z.string().uuid().optional().catch(undefined),
  village: z.string().uuid().optional().catch(undefined),
  q: z.string().max(100).optional().catch(undefined),
  min: z.number().min(0).optional().catch(undefined),
  max: z.number().min(0).optional().catch(undefined),
  sort: z.enum(["newest", "price_asc", "price_desc"]).optional().catch(undefined),
  page: z.number().int().min(1).optional().catch(undefined),
});

const activeListingTargetsQuery = queryOptions({
  queryKey: ["active-listing-targets"],
  queryFn: () => getActiveListingTargets(),
  staleTime: 60_000,
});

export const Route = createFileRoute("/listings/")({
  validateSearch: zodValidator(searchSchema),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(taxonomyQuery),
    context.queryClient.ensureQueryData(activeListingTargetsQuery),
  ]),
  head: () => ({
    meta: [
      { title: "Browse tractors, land, crops & services — Kisan Vault" },
      { name: "description", content: "Search farm equipment, land, crops, property and services for sale or rent near your village." },
      { property: "og:title", content: "Browse farm listings — Kisan Vault" },
      { property: "og:description", content: "Filter by category, state, district, town and village to find what your farm needs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ListingsPage,
});

function ListingsPage() {
  const search = Route.useSearch();
  const { user, loading } = useSession();
  const title = search.type === "rent" ? "Rent for your farm" : search.type === "sale" ? "Buy for your farm" : "All listings";
  return (
    <PageShell eyebrow="Marketplace" title={title} intro="Filter by category and location, down to your village.">
      <div className="mx-auto max-w-7xl px-5 py-10">
        {loading ? (
          <div className="grid place-items-center py-24"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : !user ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-primary"><Lock className="h-5 w-5" /></span>
            <h2 className="mt-4 font-display text-2xl font-bold">Sign in to search listings</h2>
            <p className="mt-2 text-sm text-muted-foreground">Create a free account to search ads, see seller phone numbers and send messages.</p>
            <Link to="/auth" search={{ redirect: "/listings" }} className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">Sign in or create account</Link>
          </div>
        ) : (
          <Results />
        )}
      </div>
    </PageShell>
  );
}

function Results() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/listings/" });
  const { data: tax } = useSuspenseQuery(taxonomyQuery);
  const { data: targets } = useSuspenseQuery(activeListingTargetsQuery);
  const [q, setQ] = useState(search.q ?? "");
  const [min, setMin] = useState(search.min?.toString() ?? "");
  const [max, setMax] = useState(search.max?.toString() ?? "");
  const [showFilters, setShowFilters] = useState(false);
  const loc: LocValue = { country: search.country ?? "", state: search.state ?? "", district: search.district ?? "", town: search.town ?? "", village: search.village ?? "" };
  const byType = targets.filter((t) => !search.type || t.listing_type === search.type);
  const selectedCatId = search.cat ? tax.categories.find((c) => c.slug === search.cat)?.id : undefined;
  const selectedSubId = search.sub ? tax.subcategories.find((s) => s.slug === search.sub)?.id : undefined;
  const allowedCats = new Set(byType.map((t) => t.category_id).filter((id): id is string => Boolean(id)));
  const allowedSubs = new Set(byType.filter((t) => !selectedCatId || t.category_id === selectedCatId).map((t) => t.subcategory_id).filter((id): id is string => Boolean(id)));
  const locRows = byType.filter((t) => (!selectedCatId || t.category_id === selectedCatId) && (!selectedSubId || t.subcategory_id === selectedSubId));
  const allowedLocs = new Set(locRows.flatMap((t) => [t.country_id, t.state_id, t.district_id, t.town_id, t.village_id]).filter((id): id is string => Boolean(id)));
  const res = useQuery({
    queryKey: ["search", search],
    queryFn: () => searchListings({ data: search }),
    placeholderData: keepPreviousData,
  });
  const set = (patch: Partial<typeof search>) => navigate({ search: (prev) => ({ ...prev, ...patch, page: undefined }) });
  const page = search.page ?? 1;
  const pages = Math.max(1, Math.ceil((res.data?.total ?? 0) / PAGE_SIZE));
  const u = (v: string) => v || undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
      <aside className={cn("space-y-3 lg:block", showFilters ? "block" : "hidden")}>
        <div className="flex rounded-full bg-secondary p-1">
          {([undefined, "sale", "rent"] as const).map((tp) => (
            <button key={tp ?? "all"} onClick={() => set({ type: tp, cat: undefined, sub: undefined, country: undefined, state: undefined, district: undefined, town: undefined, village: undefined })} className={cn("flex-1 rounded-full px-3 py-2 text-sm font-semibold", search.type === tp ? "bg-primary text-primary-foreground" : "text-foreground/70")}>
              {tp === "sale" ? "Buy" : tp === "rent" ? "Rent" : "All"}
            </button>
          ))}
        </div>
        <CategoryFields bySlug cat={search.cat ?? ""} sub={search.sub ?? ""} allowedCats={allowedCats} allowedSubs={allowedSubs} onChange={(c, s) => set({ cat: u(c), sub: u(s), country: undefined, state: undefined, district: undefined, town: undefined, village: undefined })} />
        <LocationFields className="!grid-cols-1" value={loc} allowed={allowedLocs} onChange={(v) => set({ country: u(v.country), state: u(v.state), district: u(v.district), town: u(v.town), village: u(v.village) })} />
        <form onSubmit={(e) => { e.preventDefault(); set({ min: min ? Number(min) : undefined, max: max ? Number(max) : undefined }); }} className="rounded-xl border border-border bg-background p-3">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Price (₹)</span>
          <div className="mt-1 flex gap-2">
            <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} placeholder="Min" className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm" />
            <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder="Max" className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm" />
          </div>
          <button className="mt-2 w-full rounded-lg bg-secondary py-1.5 text-sm font-semibold text-primary">Apply price</button>
        </form>
        <button onClick={() => { setQ(""); setMin(""); setMax(""); navigate({ search: {} }); }} className="w-full text-sm font-semibold text-muted-foreground hover:text-primary">Clear all filters</button>
      </aside>

      <div>
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={(e) => { e.preventDefault(); set({ q: q.trim() || undefined }); }} className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-4 py-2">
            <Search className="h-4 w-4 text-primary" />
            <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} placeholder="Search tractors, wheat, land…" className="w-full min-w-0 bg-transparent text-sm outline-none" />
            <button className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">Search</button>
          </form>
          <select aria-label="Sort" value={search.sort ?? "newest"} onChange={(e) => set({ sort: e.target.value as "newest" })} className="rounded-full border border-border bg-card px-4 py-2.5 text-sm">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button onClick={() => setShowFilters((v) => !v)} className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2.5 text-sm font-semibold lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Filters</button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          {res.isLoading ? "Searching…" : `${res.data?.total ?? 0} ads found`}
          {res.isFetching && !res.isLoading && <Loader2 className="ml-2 inline h-3.5 w-3.5 animate-spin" />}
        </p>
        {res.isError && <p className="mt-4 text-sm text-destructive">Search failed. Please try again.</p>}
        <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {res.data?.items.map((l) => <ListingCardView key={l.id} l={l} />)}
        </div>
        {res.data && !res.data.items.length && (
          <EmptyState title="No ads match your filters">Try a wider location or clear some filters.</EmptyState>
        )}
        {pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button disabled={page <= 1} onClick={() => navigate({ search: (p) => ({ ...p, page: page - 1 }) })} className="grid h-10 w-10 place-items-center rounded-full border border-border disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
            <span className="text-sm font-semibold">Page {page} of {pages}</span>
            <button disabled={page >= pages} onClick={() => navigate({ search: (p) => ({ ...p, page: page + 1 }) })} className="grid h-10 w-10 place-items-center rounded-full border border-border disabled:opacity-40" aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
          </div>
        )}
      </div>
    </div>
  );
}
