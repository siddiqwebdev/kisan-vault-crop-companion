import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOffers } from "@/lib/market/offers.functions";
import { formatPrice } from "@/lib/market/shared";
import { useLanguage } from "./LanguageProvider";

export const offersQuery = queryOptions({ queryKey: ["offers"], queryFn: () => getOffers(), staleTime: 30_000, refetchInterval: 60_000 });
export function OffersWindow() {
  const { data } = useSuspenseQuery(offersQuery);
  const { t } = useLanguage();
  const [tab, setTab] = useState("all");
  const shown = data.filter((o) => tab === "all" || (tab === "listings" ? !!o.listing_id : !o.listing_id));
  return <section id="offers" className="border-y border-border bg-secondary/40 py-16">
    <div className="mx-auto max-w-7xl px-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0"><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary"><Tag className="h-4 w-4 shrink-0" />{t("offers.eyebrow")}</p><h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("offers.heading")}</h2></div>
        <Tag className="h-10 w-10 shrink-0 text-accent" />
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto" role="group" aria-label={t("offers.heading")}>
        {["all", "promotions", "listings"].map((key) => <Button key={key} variant={tab === key ? "default" : "outline"} aria-pressed={tab === key} onClick={() => setTab(key)}>{t(`offers.${key}`)}</Button>)}
      </div>
      {!shown.length ? <div className="py-12 text-center text-muted-foreground"><Tag className="mx-auto mb-3 h-7 w-7" /><p>{t("offers.empty")}</p></div> : <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((o) => <article key={o.id} className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="relative aspect-[16/10] bg-secondary">{o.image_url || o.listing?.image ? <img src={o.image_url || o.listing?.image || ""} alt={o.title} loading="lazy" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-primary"><Tag className="h-16 w-16" /></div>}{o.badge && <span className="absolute left-3 top-3 max-w-[calc(100%-24px)] rounded-md bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">{o.badge}</span>}</div>
          <div className="p-5"><p className="text-xs font-semibold text-primary">{t(o.listing_id ? "offers.listings" : "offers.promotions")}</p><h3 className="mt-2 text-xl font-semibold">{o.title}</h3>{o.description && <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{o.description}</p>}{o.listing && <p className="mt-3 font-semibold text-primary">{formatPrice(o.listing.price, o.listing.price_unit)}</p>}{o.ends_at && <p className="mt-3 text-xs text-muted-foreground">{t("offers.until")} {new Date(o.ends_at).toLocaleDateString()}</p>}
            <Button asChild className="mt-5 w-full">{o.listing_id ? <Link to="/listings/$id" params={{ id: o.listing_id }}>{t("offers.view")}<ArrowUpRight /></Link> : <a href={o.link_url} target="_blank" rel="noopener noreferrer">{t("offers.view")}<ArrowUpRight /></a>}</Button>
          </div>
        </article>)}
      </div>}
    </div>
  </section>;
}