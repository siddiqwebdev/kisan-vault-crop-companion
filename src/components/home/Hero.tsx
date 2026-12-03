import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Search, MapPin, ShieldCheck, Users, Store, Star, Lock, Tag, Layers, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/market/ui";
import { LocationSummary } from "@/components/market/LocationPicker";
import { activeSearchQuery } from "@/lib/kisan-api/search-hooks";
import { activeFacetIds, locationTarget, resolveSearchLocation } from "@/lib/kisan-api/active-filters";
import { useSavedLocation } from "@/lib/market/saved-location";
import { taxonomyQuery } from "@/lib/market/hooks";
import { useLanguage } from "./LanguageProvider";
import { useSession } from "@/lib/use-session";
import heroAsset from "@/assets/kisanvault-hero-banner.jpg.asset.json";
import { cn } from "@/lib/utils";

const tabs = ["Buy", "Rent", "Sell"] as const;
const tabConfig = {
  Buy: { q: "search.buyPlaceholder", cta: "search.cta" },
  Rent: { q: "search.rentPlaceholder", cta: "search.rentCta" },
  Sell: { q: "search.sellPlaceholder", cta: "search.sellCta" },
} as const;
const stats = [
  { icon: Users, value: "2.4L+", labelKey: "stats.farmers" },
  { icon: Store, value: "58K+", labelKey: "stats.listings" },
  { icon: MapPin, value: "12K+", labelKey: "stats.villages" },
  { icon: Star, value: "4.8", labelKey: "stats.rating" },
];

function SearchForm({ tab }: { tab: (typeof tabs)[number] }) {
  const { t } = useLanguage();
  const { user } = useSession();
  const navigate = useNavigate();
  const [catId, setCatId] = useState<number>(0);
  const [subId, setSubId] = useState<number>(0);
  const [q, setQ] = useState("");
  const [loc] = useSavedLocation();
  const { data: legacy } = useSuspenseQuery(taxonomyQuery);
  const active = useQuery(activeSearchQuery);
  const mode = tab === "Rent" ? "R" : tab === "Buy" ? "B" : "Both";
  const target = active.data ? locationTarget(resolveSearchLocation(loc, legacy.locations, active.data.locations)) : {};
  const allowedCats = active.data ? activeFacetIds(active.data, "category", mode, target) : new Set<number>();
  const allowedSubs = active.data ? activeFacetIds(active.data, "subcategory", mode, { ...target, category: catId }) : new Set<number>();
  const activeCategories = (active.data?.categories ?? []).filter((c) => allowedCats.has(c.code));
  const subs = (active.data?.subcategories ?? []).filter((s) => s.parentCode === catId && allowedSubs.has(s.code));
  const catKey = [...allowedCats].join(",");
  const subKey = [...allowedSubs].join(",");
  useEffect(() => {
    if (!active.data) return;
    if (catId && !allowedCats.has(catId)) { setCatId(0); setSubId(0); }
    else if (subId && !allowedSubs.has(subId)) setSubId(0);
  }, [active.data, catId, subId, catKey, subKey]);
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (tab === "Sell") {
        navigate({ to: "/post-ad" });
        return;
      }
      navigate({
        to: "/live-market",
        search: {
          type: tab === "Rent" ? ("R" as const) : ("B" as const),
          ...(catId > 0 ? { cat: catId } : {}),
          ...(subId > 0 ? { sub: subId } : {}),
          ...(target.country ? { country: target.country } : {}),
          ...(target.state ? { state: target.state } : {}),
          ...(target.district ? { district: target.district } : {}),
          ...(target.town ? { city: target.town } : {}),
          ...(target.village ? { village: target.village } : {}),
          ...(q.trim() ? { q: q.trim() } : {}),
        },
      });
    }} className="grid gap-2 rounded-2xl bg-background p-2">
      <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        <SelectField
          icon={Tag}
          label={t("search.category")}
          value={catId ? String(catId) : ""}
          onChange={(v) => { setCatId(Number(v) || 0); setSubId(0); }}
          placeholder={t("search.allCategories")}
          disabled={!active.data || active.isError}
          options={activeCategories.map((c) => ({ value: String(c.code), label: c.name }))}
        />
        <SelectField
          icon={Layers}
          label={t("search.subcategory")}
          value={subId ? String(subId) : ""}
          onChange={(v) => setSubId(Number(v) || 0)}
          placeholder={t("search.allSubcategories")}
          disabled={!catId || !subs.length}
          options={subs.map((s) => ({ value: String(s.code), label: s.name }))}
        />
        <label className="flex min-w-0 flex-col gap-1 rounded-xl border border-border px-3 py-2 hover:bg-muted sm:col-span-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{t("search.keyword")}</span>
          <span className="flex min-w-0 items-center gap-2">
            <Search className="h-4 w-4 shrink-0 text-primary" />
            <input aria-label={t("search.keyword")} title={t(tabConfig[tab].q)} value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} placeholder={t(tabConfig[tab].q)} className="w-full min-w-0 bg-transparent text-sm outline-none" />
          </span>
        </label>
      </div>
      {tab !== "Sell" && <LocationSummary mode={mode} category={catId} subcategory={subId} />}
      {active.isError && <div role="alert" className="flex items-center justify-center gap-2 text-sm text-destructive"><span>Could not load active search choices.</span><Button type="button" variant="link" onClick={() => active.refetch()}>Retry</Button></div>}
      <Button type="submit" disabled={tab !== "Sell" && (!active.data || active.isError)} className="h-auto rounded-xl px-7 py-3 text-sm font-semibold hover:bg-forest">
        {active.isPending && tab !== "Sell" ? <Loader2 className="h-4 w-4 animate-spin" /> : user || tab === "Sell" ? <Search className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
        {t(tabConfig[tab].cta)}
      </Button>
      {!user && (
        <p className="text-center text-xs text-muted-foreground">
          {t("search.signinHint")}
        </p>
      )}
    </form>
  );
}

export function Hero() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Buy");
  return (
    <section className="relative isolate min-h-[min(92vh,960px)] overflow-hidden bg-forest">
      <img src={heroAsset.url} alt="Farmer using the KisanVault app beside his tractor in a green field" width={4320} height={2100} fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 h-[420px] w-full object-cover object-right-top sm:h-[600px] lg:h-full" />
      <div className="absolute inset-0 -z-10 bg-hero-overlay" />
      <div className="mx-auto flex min-h-[min(92vh,960px)] max-w-7xl flex-col justify-end px-5 pb-14 pt-[350px] sm:pt-32">
        <div className="max-w-3xl animate-rise sm:max-w-[60%] lg:max-w-[64%]">
          <span className="inline-flex items-center gap-2 rounded-full bg-forest-foreground/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-forest-foreground backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5 text-leaf" /> {t("hero.badge")}
          </span>
          <h1 className="mt-5 break-words font-display text-5xl font-semibold leading-[1.15] text-forest-foreground sm:text-6xl xl:text-7xl">
            {t("hero.title")}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-forest-foreground/85">
            {t("hero.subtitle")}
          </p>
        </div>

        <div className="mt-10 w-full animate-rise rounded-3xl border border-forest-foreground/20 bg-forest-foreground/10 p-3 shadow-lift backdrop-blur-xl [animation-delay:150ms] lg:max-w-[66%]">
          <div className="mb-3 grid grid-cols-3 gap-1 px-1 sm:flex">
            {tabs.map((tabName) => (
              <button key={tabName} type="button" aria-pressed={tab === tabName} onClick={() => setTab(tabName)} className={cn("min-w-0 truncate rounded-full px-3 py-2 text-sm sm:px-5 font-semibold transition-colors", tab === tabName ? "bg-background text-foreground" : "text-forest-foreground hover:bg-forest-foreground/10")}>{t(`nav.${tabName.toLowerCase()}`)}</button>
            ))}
          </div>
          <SearchForm key={tab} tab={tab} />
        </div>

        <div className="mt-8 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4 lg:max-w-[66%]">
          {stats.map(({ icon: Icon, value, labelKey }) => (
            <div key={labelKey} className="flex min-w-0 items-center gap-3 text-forest-foreground">
              <Icon className="h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <div className="font-display text-2xl font-semibold leading-none">{value}</div>
                <div className="text-xs text-forest-foreground/70">{t(labelKey)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
