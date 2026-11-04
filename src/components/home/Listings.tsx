import { useState } from "react";
import { Tractor, Home, Map, Wheat, Wrench, Grid3x3, Heart, MapPin, Clock, BadgeCheck, ArrowRight, Share2 } from "lucide-react";
import { listings, formatINR } from "./data";
import { cn } from "@/lib/utils";

const categories = [
  { icon: Tractor, label: "Equipment", count: "18.2K" },
  { icon: Home, label: "Property", count: "4.1K" },
  { icon: Map, label: "Land", count: "9.6K" },
  { icon: Wheat, label: "Crops", count: "21K" },
  { icon: Wrench, label: "Services", count: "3.4K" },
  { icon: Grid3x3, label: "More", count: "1.2K" },
];

const filters = ["All", "Equipment", "Property", "Land", "Crops"] as const;

export function Categories() {
  return (
    <section className="mx-auto -mt-1 max-w-7xl px-5 py-16">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {categories.map(({ icon: Icon, label, count }) => (
          <a key={label} href="#latest" className="group rounded-2xl border border-border bg-card p-5 text-center transition-all hover:-translate-y-1 hover:border-leaf hover:shadow-lift">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="h-6 w-6" />
            </span>
            <div className="mt-3 text-sm font-semibold">{label}</div>
            <div className="text-xs text-muted-foreground">{count} listings</div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Listings() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [saved, setSaved] = useState<number[]>([]);
  const shown = filter === "All" ? listings : listings.filter((l) => l.category === filter);
  return (
    <section id="latest" className="mx-auto max-w-7xl px-5 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-leaf">Fresh today</p>
          <h2 className="mt-1 font-display text-4xl font-semibold">Latest near you</h2>
        </div>
        <a href="#" className="flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2 transition-all">View all listings <ArrowRight className="h-4 w-4" /></a>
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors", filter === f ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary")}>{f}</button>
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
                  <button aria-label="Share" className="grid h-8 w-8 place-items-center rounded-full bg-background/90 backdrop-blur"><Share2 className="h-3.5 w-3.5" /></button>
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
                <button className="mt-4 w-full rounded-xl border border-primary py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">View details</button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
