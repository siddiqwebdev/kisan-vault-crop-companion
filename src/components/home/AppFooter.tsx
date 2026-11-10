import { Apple, Play, QrCode, Search, Tractor, Wheat, Map, Home, Mail, Phone, MapPin, Facebook, Instagram, Youtube, Twitter } from "lucide-react";
import tractor from "@/assets/tractor.jpg";
import wheat from "@/assets/wheat.jpg";
import { Link } from "@tanstack/react-router";
import { Logo } from "./Header";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { subscribeNewsletter } from "@/lib/market/public.functions";
import { SOCIAL_LINKS } from "@/lib/site";
import { LanguagePicker, useLanguage } from "./LanguageProvider";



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
  const [email, setEmail] = useState("");
  const sub = useMutation({ mutationFn: () => subscribeNewsletter({ data: { email } }) });
  const { t } = useLanguage();
  return (
    <footer className="bg-forest pt-20 text-forest-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm opacity-70">{t("footer.tagline")}</p>
          <div className="mt-6 flex gap-2">
            {([[Facebook, SOCIAL_LINKS.facebook, "Facebook"], [Instagram, SOCIAL_LINKS.instagram, "Instagram"], [Youtube, SOCIAL_LINKS.youtube, "YouTube"], [Twitter, SOCIAL_LINKS.twitter, "X"]] as const).filter(([, url]) => url).map(([I, url, name]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name} className="grid h-10 w-10 place-items-center rounded-full border border-forest-foreground/20 hover:bg-leaf hover:text-forest"><I className="h-4 w-4" /></a>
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
          {sub.isSuccess ? <p className="mt-4 rounded-full bg-forest-foreground/10 px-4 py-3 text-sm font-semibold text-leaf">You're subscribed. Thank you!</p> : (
          <form onSubmit={(e) => { e.preventDefault(); sub.mutate(); }} className="mt-4 flex rounded-full bg-forest-foreground/10 p-1">
            <input type="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("footer.email")} className="w-full bg-transparent px-4 text-sm outline-none placeholder:text-forest-foreground/50" />
            <button className="rounded-full bg-leaf px-4 py-2 text-sm font-semibold text-forest">{t("footer.join")}</button>
          </form>)}
          {sub.isError && <p className="mt-2 text-xs text-destructive">{sub.error.message}</p>}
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
