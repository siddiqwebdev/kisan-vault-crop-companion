import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Menu, MapPin, X, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/use-session";
import { useComingSoon } from "./ComingSoon";
import { BrandMark } from "./BrandMark";
import { LanguagePicker, useLanguage } from "./LanguageProvider";

const links = [
  { key: "nav.buy", en: "Buy" },
  { key: "nav.rent", en: "Rent" },
  { key: "nav.sell", en: "Sell" },
  { key: "nav.services", en: "Services" },
  { key: "nav.about", en: "About" },
  { key: "nav.contact", en: "Contact" },
];

export function Logo({ light }: { light?: boolean }) {
  return (
    <a href="/" aria-label="Kisan Vault home" className="flex items-center gap-2.5">
      <BrandMark className="h-10 w-12 shrink-0" />
      <span className={cn("flex flex-col leading-none", light ? "text-forest-foreground" : "text-foreground")}>
        <span className="font-display text-lg font-extrabold tracking-wide">
          KISAN VAULT<sup className="ml-0.5 text-[0.5em] font-bold">™</sup>
        </span>
        <span className="mt-1 text-[0.62rem] font-semibold tracking-[0.42em]">IT’S OURS</span>
      </span>
    </a>
  );
}

export function Header() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { open: comingSoon } = useComingSoon();
  const { t } = useLanguage();
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);
  const light = !solid;

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setOpen(false);
    navigate({ to: "/", replace: true });
  }

  const displayName =
    (user?.user_metadata?.['full_name'] as string | undefined)?.trim() || user?.email?.split("@")[0] || "";
  const initial = (displayName || "K").charAt(0).toUpperCase();
  return (
    <>
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", solid ? "bg-background/90 shadow-soft backdrop-blur-md" : "bg-transparent")}>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 py-4">
        <div className="flex items-center gap-5">
          <Logo light={light} />
          <button onClick={() => comingSoon("Location picker")} className={cn("hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium md:flex", light ? "border-forest-foreground/30 text-forest-foreground" : "border-border text-muted-foreground")}>
            <MapPin className="h-3.5 w-3.5" /> Hyderabad, Telangana
          </button>
        </div>
        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <a key={l.key} href="#" onClick={(e) => { e.preventDefault(); comingSoon(`${l.en} page`); }} className={cn("text-sm font-medium transition-colors hover:text-leaf", light ? "text-forest-foreground/90" : "text-foreground/80")}>{t(l.key)}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguagePicker light={light} className="hidden md:block" />
          {!loading && !user && (
            <Link to="/auth" search={{ redirect: "/" }} className={cn("hidden text-sm font-semibold sm:block", light ? "text-forest-foreground" : "text-foreground")}>{t("header.signin")}</Link>
          )}
          {!loading && user && (
            <span className="hidden items-center gap-2 sm:flex">
              <span className={cn("flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold", light ? "bg-forest-foreground/20 text-forest-foreground" : "bg-primary/15 text-primary")} title={user.email ?? undefined}>
                {initial}
              </span>
              <button onClick={handleSignOut} aria-label="Sign out" className={cn("flex items-center gap-1 text-sm font-semibold transition-colors hover:text-leaf", light ? "text-forest-foreground" : "text-foreground")}>
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </span>
          )}
          {user ? (
            <a href="#" onClick={(e) => { e.preventDefault(); comingSoon("Post free ad"); }} className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-transform hover:scale-105">{t("header.postad")}</a>
          ) : (
            <Link to="/auth" search={{ redirect: "/" }} className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-transform hover:scale-105">{t("header.postad")}</Link>
          )}
          <button aria-label="Open menu" onClick={() => setOpen(true)} className={cn("lg:hidden", light ? "text-forest-foreground" : "text-foreground")}>
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>
    </header>
    {open && (
      <div className="fixed inset-0 z-[60] bg-forest/95 p-6 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between">
          <Logo light />
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="text-forest-foreground"><X className="h-7 w-7" /></button>
        </div>
        <nav className="mt-10 flex flex-col gap-6">
          {links.map((l) => (
            <a key={l.key} href="#" onClick={(e) => { e.preventDefault(); setOpen(false); comingSoon(`${l.en} page`); }} className="font-display text-3xl text-forest-foreground">{t(l.key)}</a>
          ))}
        </nav>
        <div className="mt-10">
          <LanguagePicker light />
        </div>
        <div className="mt-8 border-t border-forest-foreground/20 pt-6">
          {user ? (
            <button onClick={handleSignOut} className="flex items-center gap-2 font-display text-2xl text-forest-foreground">
              <LogOut className="h-6 w-6" /> Sign out
            </button>
          ) : (
            <Link to="/auth" search={{ redirect: "/" }} onClick={() => setOpen(false)} className="font-display text-2xl text-forest-foreground">
              {t("header.signin")}
            </Link>
          )}
        </div>
      </div>
    )}
    </>
  );
}
