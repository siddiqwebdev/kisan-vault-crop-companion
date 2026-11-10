import { Apple, Play, QrCode, Search, Tractor, Wheat, Map, Home, Mail, Phone, MapPin, Facebook, Instagram, Youtube, Twitter } from "lucide-react";
import tractor from "@/assets/tractor.jpg";
import wheat from "@/assets/wheat.jpg";
import { Link } from "@tanstack/react-router";
import { Logo } from "./Header";
import { useComingSoon } from "./ComingSoon";
import { LanguagePicker, useLanguage } from "./LanguageProvider";

function PhoneMock() {
  return (
    <div className="relative mx-auto w-64 animate-float rounded-[2.5rem] border-[10px] border-forest bg-background p-3 shadow-lift">
      <div className="mx-auto mb-3 h-5 w-24 rounded-full bg-forest" />
      <div className="rounded-2xl bg-primary p-3 text-primary-foreground">
        <div className="font-display text-sm font-semibold">Namaste, Ramesh 👋</div>
        <div className="mt-2 flex items-center gap-2 rounded-lg bg-background px-2 py-1.5 text-[10px] text-muted-foreground"><Search className="h-3 w-3" /> Search tractors, crops…</div>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {[Tractor, Wheat, Map, Home].map((I, k) => (
          <span key={k} className="grid aspect-square place-items-center rounded-xl bg-secondary text-primary"><I className="h-4 w-4" /></span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[tractor, wheat].map((src, k) => (
          <div key={k} className="overflow-hidden rounded-xl border border-border">
            <img src={src} alt="" loading="lazy" width={944} height={704} className="aspect-square w-full object-cover" />
            <div className="p-1.5 text-[10px] font-bold text-primary">{k ? "₹2,650/q" : "₹2,800/day"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AppDownload() {
  const { open: comingSoon } = useComingSoon();
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-7xl px-5 py-24">
      <div className="grid items-center gap-12 overflow-hidden rounded-[2rem] bg-card p-8 shadow-soft md:grid-cols-2 md:p-14">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-leaf">{t("app.eyebrow")}</p>
          <h2 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">{t("app.heading")}</h2>
          <p className="mt-4 text-lg text-muted-foreground">{t("app.desc")}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#" onClick={(e) => { e.preventDefault(); comingSoon("Android app"); }} className="flex items-center gap-3 rounded-xl bg-forest px-5 py-3 text-forest-foreground"><Play className="h-6 w-6 fill-current" /><span className="text-left leading-tight"><span className="block text-[10px] opacity-70">GET IT ON</span><b>Google Play</b></span></a>
            <a href="#" onClick={(e) => { e.preventDefault(); comingSoon("iOS app"); }} className="flex items-center gap-3 rounded-xl bg-forest px-5 py-3 text-forest-foreground"><Apple className="h-6 w-6" /><span className="text-left leading-tight"><span className="block text-[10px] opacity-70">Download on the</span><b>App Store</b></span></a>
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-border px-3 py-2 text-xs text-muted-foreground"><QrCode className="h-8 w-8 text-foreground" /> {t("app.scan")}</div>
          </div>
        </div>
        <PhoneMock />
      </div>
    </section>
  );
}

type FootLink = { label: string; to: "/listings" | "/services" | "/about" | "/how-it-works" | "/contact" | "/post-ad"; search?: { cat?: string; type?: "rent" } };
const cols: { headingKey: string; items: FootLink[] }[] = [
  { headingKey: "footer.marketplace", items: [
    { label: "Tractors & equipment", to: "/listings", search: { cat: "equipment" } },
    { label: "Land", to: "/listings", search: { cat: "land" } },
    { label: "Crops", to: "/listings", search: { cat: "crops" } },
    { label: "Services", to: "/services" },
    { label: "Equipment rental", to: "/listings", search: { cat: "equipment", type: "rent" } },
  ] },
  { headingKey: "footer.company", items: [
    { label: "About us", to: "/about" },
    { label: "How it works", to: "/how-it-works" },
    { label: "Post a free ad", to: "/post-ad" },
    { label: "Contact us", to: "/contact" },
  ] },
];

export function Footer() {
  const { open: comingSoon } = useComingSoon();
  const { t } = useLanguage();
  return (
    <footer className="bg-forest pt-20 text-forest-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm opacity-70">{t("footer.tagline")}</p>
          <div className="mt-6 flex gap-2">
            {[Facebook, Instagram, Youtube, Twitter].map((I, k) => (
              <a key={k} href="#" onClick={(e) => { e.preventDefault(); comingSoon("Social profiles"); }} aria-label="Social link" className="grid h-10 w-10 place-items-center rounded-full border border-forest-foreground/20 hover:bg-leaf hover:text-forest"><I className="h-4 w-4" /></a>
            ))}
          </div>
        </div>
        {cols.map(({ headingKey, items }) => (
          <div key={headingKey}>
            <h4 className="font-semibold">{t(headingKey)}</h4>
            <ul className="mt-4 space-y-2.5 text-sm opacity-70">{items.map((i) => <li key={i.label}><Link to={i.to} search={i.search ?? {}} className="hover:text-leaf">{i.label}</Link></li>)}</ul>
          </div>
        ))}
        <div>
          <h4 className="font-semibold">{t("footer.stayloop")}</h4>
          <form onSubmit={(e) => { e.preventDefault(); comingSoon("Newsletter"); }} className="mt-4 flex rounded-full bg-forest-foreground/10 p-1">
            <input type="email" placeholder={t("footer.email")} className="w-full bg-transparent px-4 text-sm outline-none placeholder:text-forest-foreground/50" />
            <button className="rounded-full bg-leaf px-4 py-2 text-sm font-semibold text-forest">{t("footer.join")}</button>
          </form>
          <ul className="mt-6 space-y-2 text-sm opacity-70">
            <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> 1800-123-4567</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> hello@kisanvault.in</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Hyderabad, Telangana</li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-forest-foreground/15 px-5 py-6 text-xs opacity-60">
        <span>{t("footer.rights")}</span>
        <LanguagePicker light />
      </div>
    </footer>
  );
}
