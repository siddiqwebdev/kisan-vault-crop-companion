import { useState } from "react";
import { Search, MapPin, LayoutGrid, ShieldCheck, Users, Store, Star, Layers, Globe, Building2, Home } from "lucide-react";
import { categoryTree, locationTree } from "./filters";
import hero from "@/assets/hero-farm.jpg";
import { cn } from "@/lib/utils";

const tabs = ["Buy", "Rent", "Sell"] as const;
const tabConfig = {
  Buy: { cats: ["All categories", "Tractors", "Land", "Crops", "Property", "Equipment"], q: "What do you want to buy?", cta: "Search" },
  Rent: { cats: ["All rentals", "Tractors", "Harvesters", "JCB", "Land on lease", "Farm services"], q: "What do you want to rent?", cta: "Find rentals" },
  Sell: { cats: ["What are you selling?", "Tractor", "Land", "Crops", "Property", "Equipment"], q: "Title, e.g. Mahindra 575 DI, 2019", cta: "Post listing" },
} as const;
const stats = [
  { icon: Users, value: "2.4L+", label: "Farmers" },
  { icon: Store, value: "58K+", label: "Live listings" },
  { icon: MapPin, value: "12K+", label: "Villages" },
  { icon: Star, value: "4.8", label: "App rating" },
];

function Field({ icon: Icon, label, value, onChange, options, placeholder, disabled }: { icon: typeof MapPin; label: string; value: string; onChange: (v: string) => void; options: string[]; placeholder: string; disabled?: boolean }) {
  return (
    <label className={cn("flex flex-col gap-0.5 rounded-xl border border-border/60 px-3 py-2 transition-colors hover:bg-muted", disabled && "opacity-50")}>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4 shrink-0 text-primary" />
        <select aria-label={label} disabled={disabled} value={value} onChange={(e) => onChange(e.target.value)} className="w-full min-w-0 bg-transparent text-sm font-medium outline-none disabled:cursor-not-allowed">
          <option value="">{placeholder}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </span>
    </label>
  );
}

function SearchForm({ tab }: { tab: (typeof tabs)[number] }) {
  const [cat, setCat] = useState("");
  const [sub, setSub] = useState("");
  const [country, setCountry] = useState("India");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [town, setTown] = useState("");
  const [village, setVillage] = useState("");
  const states = country ? locationTree[country] ?? {} : {};
  const districts = state ? states[state] ?? {} : {};
  const towns = district ? districts[district] ?? {} : {};
  const villages = town ? towns[town] ?? [] : [];
  return (
    <form onSubmit={(e) => { e.preventDefault(); const el = document.getElementById(tab === "Sell" ? "app" : "latest") ?? document.getElementById("latest"); el?.scrollIntoView({ behavior: "smooth" }); }} className="grid gap-2 rounded-2xl bg-background p-2">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr]">
        <Field icon={LayoutGrid} label="Category" value={cat} onChange={(v) => { setCat(v); setSub(""); }} options={Object.keys(categoryTree)} placeholder={tabConfig[tab].cats[0]} />
        <Field icon={Layers} label="Sub category" value={sub} onChange={setSub} options={cat ? categoryTree[cat] ?? [] : []} placeholder={cat ? "All sub categories" : "Pick a category first"} disabled={!cat} />
        <label className="flex flex-col gap-0.5 rounded-xl border border-border/60 px-3 py-2 hover:bg-muted sm:col-span-2 lg:col-span-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Keyword</span>
          <span className="flex items-center gap-2">
            <Search className="h-4 w-4 shrink-0 text-primary" />
            <input placeholder={tabConfig[tab].q} className="w-full bg-transparent text-sm outline-none" />
          </span>
        </label>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <Field icon={Globe} label="Country" value={country} onChange={(v) => { setCountry(v); setState(""); setDistrict(""); setTown(""); setVillage(""); }} options={Object.keys(locationTree)} placeholder="Any country" />
        <Field icon={MapPin} label="State" value={state} onChange={(v) => { setState(v); setDistrict(""); setTown(""); setVillage(""); }} options={Object.keys(states)} placeholder="All states" disabled={!country} />
        <Field icon={MapPin} label="District" value={district} onChange={(v) => { setDistrict(v); setTown(""); setVillage(""); }} options={Object.keys(districts)} placeholder="All districts" disabled={!state} />
        <Field icon={Building2} label="Nearest town" value={town} onChange={(v) => { setTown(v); setVillage(""); }} options={Object.keys(towns)} placeholder="All towns" disabled={!district} />
        <Field icon={Home} label="Village" value={village} onChange={setVillage} options={villages} placeholder="All villages" disabled={!town} />
      </div>
      <button type="submit" className="flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-forest">
        <Search className="h-4 w-4" /> {tabConfig[tab].cta}
      </button>
    </form>
  );
}

export function Hero() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Buy");
  return (
    <section className="relative isolate min-h-[92vh] overflow-hidden">
      <img src={hero} alt="Farmer standing beside his tractor at sunset" width={1920} height={1088} className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-hero-overlay" />
      <div className="mx-auto flex min-h-[92vh] max-w-7xl flex-col justify-end px-5 pb-14 pt-32">
        <div className="max-w-3xl animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full bg-forest-foreground/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-forest-foreground backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5 text-leaf" /> Built for India's farmers
          </span>
          <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.02] text-forest-foreground sm:text-7xl">
            Everything your farm needs, <em className="text-accent">in one place.</em>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-forest-foreground/85">
            Buy, rent and sell tractors, land, crops and services directly with verified farmers near you.
          </p>
        </div>

        <div className="mt-10 max-w-5xl animate-rise rounded-3xl border border-forest-foreground/20 bg-forest-foreground/10 p-3 shadow-lift backdrop-blur-xl [animation-delay:150ms]">
          <div className="mb-3 flex gap-1 px-1">
            {tabs.map((t) => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={cn("rounded-full px-5 py-2 text-sm font-semibold transition-colors", tab === t ? "bg-background text-foreground" : "text-forest-foreground hover:bg-forest-foreground/10")}>{t}</button>
            ))}
          </div>
          <SearchForm key={tab} tab={tab} />
        </div>

        <div className="mt-8 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3 text-forest-foreground">
              <Icon className="h-5 w-5 text-accent" />
              <div>
                <div className="font-display text-2xl font-semibold leading-none">{value}</div>
                <div className="text-xs text-forest-foreground/70">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
