import { useState } from "react";
import { Tractor, Home, Map, Wheat, Wrench, Grid3x3, Heart, MapPin, Clock, BadgeCheck, ArrowRight, ArrowUpRight, Share2 } from "lucide-react";
import { listings, formatINR } from "./data";
import { cn } from "@/lib/utils";
import { useComingSoon } from "./ComingSoon";
import { useLanguage } from "./LanguageProvider";
import tractorImg from "@/assets/tractor.jpg";
import farmhouseImg from "@/assets/farmhouse.jpg";
import landImg from "@/assets/land.jpg";
import wheatImg from "@/assets/wheat.jpg";
import jcbImg from "@/assets/jcb.png";
import fieldBandImg from "@/assets/field-band.jpg";

const categories = [
  { icon: Tractor, labelKey: "cat.equipment", en: "Equipment", count: "18.2K", image: tractorImg },
  { icon: Home, labelKey: "cat.property", en: "Property", count: "4.1K", image: farmhouseImg },
  { icon: Map, labelKey: "cat.land", en: "Land", count: "9.6K", image: landImg },
  { icon: Wheat, labelKey: "cat.crops", en: "Crops", count: "21K", image: wheatImg },
  { icon: Wrench, labelKey: "cat.services", en: "Services", count: "3.4K", image: jcbImg },
  { icon: Grid3x3, labelKey: "cat.more", en: "More", count: "1.2K", image: fieldBandImg },
];

const filters = [
  { key: "list.all", en: "All" },
  { key: "cat.equipment", en: "Equipment" },
  { key: "cat.property", en: "Property" },
  { key: "cat.land", en: "Land" },
  { key: "cat.crops", en: "Crops" },
] as const;

export function Categories() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto -mt-1 max-w-7xl px-5 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-leaf">{t("cat.eyebrow")}</p>
          <h2 className="mt-1 font-display text-4xl font-semibold">{t("cat.heading")}</h2>
        </div>
        <a href="#latest" className="flex items-center gap-1 text-sm font-semibold text-primary transition-all hover:gap-2">
          {t("cat.explore")} <ArrowRight className="h-4 w-4" />
        </a>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map(({ icon: Icon, labelKey, en, count, image }) => (
          <a
            key={labelKey}
            href="#latest"
            className="group relative block aspect-[3/4] overflow-hidden rounded-3xl shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift"
          >
            <img
              src={image}
              alt={en}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/25 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
            <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-2xl border border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground backdrop-blur-md transition-colors duration-300 group-hover:bg-leaf group-hover:text-forest">
              <Icon className="h-5 w-5" />
            </span>
            <span className="absolute right-4 top-4 grid h-8 w-8 translate-y-1 place-items-center rounded-full bg-primary-foreground/15 text-primary-foreground opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight className="h-4 w-4" />
            </span>
            <div className="absolute inset-x-0 bottom-0 p-4">
              <div className="font-display text-lg font-semibold text-primary-foreground">{t(labelKey)}</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-primary-foreground/80">
                <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
                {count} {t("cat.listings")}
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Listings() {
  const [filter, setFilter] = useState<(typeof filters)[number]["en"]>("All");
  const [saved, setSaved] = useState<number[]>([]);
  const { open: comingSoon } = useComingSoon();
  const { t } = useLanguage();
  const shown = filter === "All" ? listings : listings.filter((l) => l.category === filter);
  return (
    <section id="latest" className="mx-auto max-w-7xl px-5 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-leaf">{t("list.eyebrow")}</p>
          <h2 className="mt-1 font-display text-4xl font-semibold">{t("list.heading")}</h2>
        </div>
        <a href="#" onClick={(e) => { e.preventDefault(); comingSoon("All listings"); }} className="flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2 transition-all">{t("list.viewall")} <ArrowRight className="h-4 w-4" /></a>
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.en)} className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors", filter === f.en ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary")}>{t(f.key)}</button>
        ))}
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((l) => {
          const isSaved = saved.includes(l.id);
          return (
            <article key={l.id} className="group overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={l.image} alt={l.title} loading="lazy" width={944} height={704} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <span className="rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold backdrop-blur">{l.mode}</span>
                  {l.badge && (
                    <span className={cn("flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", l.badge === "Verified" ? "bg-leaf text-forest" : "bg-accent text-accent-foreground")}>
                      {l.badge === "Verified" && <BadgeCheck className="h-3 w-3" />}{l.badge}
                    </span>
                  )}
                </div>
                <div className="absolute right-3 top-3 flex gap-1.5">
                  <button aria-label="Share" onClick={() => comingSoon("Sharing")} className="grid h-8 w-8 place-items-center rounded-full bg-background/90 backdrop-blur"><Share2 className="h-3.5 w-3.5" /></button>
                  <button aria-label={isSaved ? "Unsave" : "Save"} onClick={() => setSaved((s) => (isSaved ? s.filter((x) => x !== l.id) : [...s, l.id]))} className="grid h-8 w-8 place-items-center rounded-full bg-background/90 backdrop-blur">
                    <Heart className={cn("h-4 w-4 transition-colors", isSaved ? "fill-destructive text-destructive" : "")} />
                  </button>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-2xl font-semibold text-primary">{formatINR(l.price)}</span>
                  <span className="text-xs text-muted-foreground">{l.unit}</span>
                </div>
                <h3 className="mt-1 font-semibold">{l.title}</h3>
                <p className="text-xs text-muted-foreground">{l.detail}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{l.location}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{l.posted}</span>
                </div>
                <button onClick={() => comingSoon("Listing details")} className="mt-4 w-full rounded-xl border border-primary py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">{t("list.details")}</button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
