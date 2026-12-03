import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Heart, MapPin, Clock, ImageOff, Globe, Building2, Home, LayoutGrid, Layers, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/AppFooter";
import { useSession } from "@/lib/use-session";
import { useFavoriteIds, taxonomyQuery, childrenOf } from "@/lib/market/hooks";
import { toggleFavorite } from "@/lib/market/user.functions";
import { formatPrice, timeAgo, typeLabel, type ListingCard as Card } from "@/lib/market/shared";
import { useLanguage } from "@/components/home/LanguageProvider";

export function PageShell({ children, title, eyebrow, intro }: { children: ReactNode; title?: string; eyebrow?: string; intro?: ReactNode }) {
  return (
    <div className="min-h-screen bg-background font-sans">
      <Header />
      <main className="pt-20">
        {title && (
          <section className="border-b border-border bg-secondary/40">
            <div className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
              {eyebrow && <p className="text-sm font-semibold uppercase tracking-widest text-leaf">{eyebrow}</p>}
              <h1 className="mt-1 font-display text-3xl font-bold sm:text-5xl">{title}</h1>
              {intro && <div className="mt-3 max-w-2xl text-muted-foreground">{intro}</div>}
            </div>
          </section>
        )}
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function SaveButton({ id, className }: { id: string; className?: string }) {
  const { user } = useSession();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const favs = useFavoriteIds(user);
  const saved = favs.data?.includes(id) ?? false;
  const m = useMutation({
    mutationFn: (next: boolean) => toggleFavorite({ data: { id, saved: next } }),
    onMutate: (next) => {
      qc.setQueryData<string[]>(["favorite-ids", user?.id], (old = []) => (next ? [...old, id] : old.filter((x) => x !== id)));
    },
    onSuccess: (r) => {
      toast.success(r.saved ? "Saved to your list" : "Removed from saved");
      qc.invalidateQueries({ queryKey: ["favorites"] });
    },
    onError: () => {
      toast.error("Could not update saved ads");
      qc.invalidateQueries({ queryKey: ["favorite-ids"] });
    },
  });
  return (
    <button
      type="button"
      aria-label={saved ? "Remove from saved" : "Save ad"}
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
          navigate({ to: "/auth", search: { redirect: window.location.pathname } });
          return;
        }
        m.mutate(!saved);
      }}
      className={cn("grid h-9 w-9 place-items-center rounded-full bg-background/90 backdrop-blur transition-transform hover:scale-110", className)}
    >
      <Heart className={cn("h-4 w-4 transition-colors", saved && "fill-destructive text-destructive")} />
    </button>
  );
}

export function ListingCardView({ l, footer }: { l: Card; footer?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <article className="group relative overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift">
      <Link to="/listings/$id" params={{ id: l.id }} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {l.image ? (
            <img src={l.image} alt={l.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
          ) : (
            <div className="grid h-full place-items-center text-muted-foreground"><ImageOff className="h-8 w-8" /></div>
          )}
          <div className="absolute left-3 top-3 flex gap-1.5">
            <span className="rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold backdrop-blur">{t(l.listing_type === "rent" ? "list.rent" : "list.sale")}</span>
            {l.status === "sold" && <span className="rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-destructive-foreground">{t("list.sold")}</span>}
          </div>
        </div>
        <div className="p-5">
          <div className="font-display text-xl font-bold text-primary">{formatPrice(l.price, l.price_unit)}</div>
          <h3 className="mt-1 line-clamp-1 font-semibold">{l.title}</h3>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="flex min-w-0 items-center gap-1"><MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{l.location_label}</span></span>
            <span className="flex shrink-0 items-center gap-1"><Clock className="h-3.5 w-3.5" />{timeAgo(l.created_at)}</span>
          </div>
        </div>
      </Link>
      <div className="absolute right-3 top-3"><SaveButton id={l.id} /></div>
      {footer && <div className="border-t border-border px-5 py-3">{footer}</div>}
    </article>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {children && <div className="mt-2 text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

export function SelectField({ icon: Icon, label, value, onChange, options, placeholder, disabled }: {
  icon: typeof MapPin; label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; placeholder: string; disabled?: boolean;
}) {
  const selectedLabel = options.find((option) => option.value === value)?.label ?? placeholder;
  return (
    <label className={cn("flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-background px-3 py-2 transition-colors hover:bg-muted focus-within:ring-2 focus-within:ring-ring", disabled && "text-muted-foreground")}>
      <span className="break-words text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="relative flex min-h-7 min-w-0 items-center gap-2">
        <Icon className="h-4 w-4 shrink-0 text-primary" />
        <span aria-hidden="true" className="min-w-0 flex-1 break-words text-sm font-medium [overflow-wrap:anywhere]">{selectedLabel}</span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
        <select aria-label={label} title={selectedLabel} disabled={disabled} value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 h-full w-full min-w-0 cursor-pointer opacity-0 disabled:cursor-not-allowed">
          <option value="">{placeholder}</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </span>
    </label>
  );
}

export type LocValue = { country: string; state: string; district: string; town: string; village: string };
export const emptyLoc: LocValue = { country: "", state: "", district: "", town: "", village: "" };

/** Cascading Country > State > District > Nearest town > Village selects backed by the database. */
export function LocationFields({ value, onChange, className, townLabel, allowed }: { value: LocValue; onChange: (v: LocValue) => void; className?: string; townLabel?: string; allowed?: Set<string> }) {
  const { t } = useLanguage();
  const { data } = useSuspenseQuery(taxonomyQuery);
  const opts = (level: Parameters<typeof childrenOf>[2], parent: string | null) =>
    childrenOf(data.locations, parent, level)
      .filter((l) => !allowed || allowed.has(l.id))
      .map((l) => ({ value: l.id, label: l.name }));
  return (
    <div className={cn("grid min-w-0 gap-2 sm:grid-cols-2 lg:grid-cols-3", className)}>
      <SelectField icon={Globe} label={t("search.country")} value={value.country} onChange={(v) => onChange({ ...emptyLoc, country: v })} options={opts("country", null)} placeholder={t("search.anyCountry")} />
      <SelectField icon={MapPin} label={t("search.state")} value={value.state} onChange={(v) => onChange({ ...emptyLoc, country: value.country, state: v })} options={opts("state", value.country)} placeholder={t("search.allStates")} disabled={!value.country} />
      <SelectField icon={MapPin} label={t("search.district")} value={value.district} onChange={(v) => onChange({ ...value, district: v, town: "", village: "" })} options={opts("district", value.state)} placeholder={t("search.allDistricts")} disabled={!value.state} />
      <SelectField icon={Building2} label={townLabel ?? t("search.town")} value={value.town} onChange={(v) => onChange({ ...value, town: v, village: "" })} options={opts("town", value.district)} placeholder={t("search.allTowns")} disabled={!value.district} />
      <SelectField icon={Home} label={t("search.village")} value={value.village} onChange={(v) => onChange({ ...value, village: v })} options={opts("village", value.town)} placeholder={t("search.allVillages")} disabled={!value.town} />
    </div>
  );
}

/** Category > Sub category selects. Values are slugs when `bySlug`, otherwise ids. */
export function CategoryFields({ cat, sub, onChange, bySlug, allowedCats, allowedSubs }: { cat: string; sub: string; onChange: (cat: string, sub: string) => void; bySlug?: boolean; allowedCats?: Set<string>; allowedSubs?: Set<string> }) {
  const { t } = useLanguage();
  const translated = (prefix: string, slug: string, name: string) => {
    const key = `${prefix}.${slug}`;
    const label = t(key);
    return label === key ? name : label;
  };
  const { data } = useSuspenseQuery(taxonomyQuery);
  const key = (x: { id: string; slug: string }) => (bySlug ? x.slug : x.id);
  const cats = data.categories.filter((c) => !allowedCats || allowedCats.has(c.id));
  const current = cats.find((c) => key(c) === cat);
  const subs = current ? data.subcategories.filter((s) => s.category_id === current.id && (!allowedSubs || allowedSubs.has(s.id))) : [];
  return (
    <>
      <SelectField icon={LayoutGrid} label={t("search.category")} value={cat} onChange={(v) => onChange(v, "")} options={cats.map((c) => ({ value: key(c), label: translated("cat", c.slug, c.name) }))} placeholder={t("search.allCategories")} />
      <SelectField icon={Layers} label={t("search.subcategory")} value={sub} onChange={(v) => onChange(cat, v)} options={subs.map((s) => ({ value: key(s), label: translated("subcategory", s.slug, s.name) }))} placeholder={cat ? t("search.allSubcategories") : t("search.pickCategory")} disabled={!cat || !subs.length} />
    </>
  );
}

export function locationLabel(locations: { id: string; name: string }[], v: LocValue) {
  const name = (id: string) => locations.find((l) => l.id === id)?.name;
  return [name(v.village) ?? name(v.town), name(v.district), name(v.state)].filter(Boolean).join(", ");
}
