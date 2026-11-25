import { LocationPicker } from "@/components/market/LocationPicker";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Menu, X, LogOut, LayoutDashboard, ShieldCheck, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/use-session";
import { useMe } from "@/lib/market/hooks";
import { setKisanUser, useKisanSession } from "@/lib/kisan-api/session";
import { BrandMark } from "./BrandMark";
import { LanguagePicker, useLanguage } from "./LanguageProvider";

type NavLink = { key: string; en: string; to: "/listings" | "/live-market" | "/post-ad" | "/services" | "/tools" | "/offers" | "/contact" | "/how-it-works"; search?: { type: "sale" | "rent" | "B" | "R" } };
const links: NavLink[] = [
  { key: "nav.buy", en: "Buy", to: "/listings", search: { type: "sale" } },
  { key: "nav.rent", en: "Rent", to: "/listings", search: { type: "rent" } },
  { key: "nav.live", en: "Live Market", to: "/live-market", search: { type: "B" } },
  { key: "nav.sell", en: "Sell", to: "/post-ad" },
  { key: "nav.tools", en: "Mandi & Tools", to: "/tools" },
  { key: "nav.offers", en: "Offers", to: "/offers" },
  { key: "nav.contact", en: "Contact", to: "/contact" },
];

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link to="/" aria-label="Kisan Vault home" className="flex shrink-0 items-center gap-2 whitespace-nowrap">
      <BrandMark className="h-9 w-11 shrink-0 xl:h-10 xl:w-12" />
      <span className={cn("flex flex-col leading-none", light ? "text-forest-foreground" : "text-foreground")}>
        <span className="font-display text-base font-extrabold tracking-wide xl:text-lg">
          KISAN VAULT<sup className="ml-0.5 text-[0.5em] font-bold">™</sup>
        </span>
        <span className="mt-1 text-[0.58rem] font-semibold tracking-[0.38em] xl:text-[0.62rem] xl:tracking-[0.42em]">IT’S OURS</span>
      </span>
    </Link>
  );
}

/** `overlay` = transparent over a hero photo until scrolled (homepage only). */
export function Header({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const { user, loading } = useSession();
  const kisanUser = useKisanSession();
  const me = useMe(user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);
  const solid = !overlay || scrolled;
  const light = !solid;

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setKisanUser(null);
    setOpen(false);
    navigate({ to: "/auth", search: { redirect: "/" }, replace: true });
  }

  const displayName =
    kisanUser?.Cust_Name?.trim() ||
    (user?.user_metadata?.["full_name"] as string | undefined)?.trim() || user?.email?.split("@")[0] || "";
  const initial = (displayName || "K").charAt(0).toUpperCase();
  const signedIn = Boolean(user || kisanUser);
  const linkCls = cn("shrink-0 whitespace-nowrap text-[13px] font-medium transition-colors hover:text-leaf xl:text-sm", light ? "text-forest-foreground/90" : "text-foreground/80");
  return (
    <>
      <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", solid ? "bg-background/95 shadow-soft backdrop-blur-md" : "bg-transparent")}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 xl:gap-4 xl:px-5 xl:py-3.5">
          <Logo light={light} />
          <nav className="hidden items-center gap-3.5 lg:flex xl:gap-5">
            {links.map((l) => (
              <Link key={l.key} to={l.to} search={l.search as never} className={linkCls} activeProps={{ className: "text-leaf" }} activeOptions={{ includeSearch: true }}>
                {t(l.key) === l.key ? l.en : t(l.key)}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1.5 xl:gap-2">
            <LocationPicker light={light} className="hidden md:block" />
            <LanguagePicker light={light} className="hidden xl:block" />
            <LanguagePicker light={light} compact className="xl:hidden" />
            {!loading && !signedIn && (
              <Link to="/auth" search={{ redirect: "/" }} className={cn("hidden shrink-0 whitespace-nowrap text-[13px] font-semibold sm:block xl:text-sm", light ? "text-forest-foreground" : "text-foreground")}>{t("header.signin")}</Link>
            )}
            {!loading && signedIn && (
              <span className="hidden shrink-0 items-center gap-2 sm:flex xl:gap-3">
                {me.data?.isAdmin && (
                  <Link to="/admin" className={cn("flex shrink-0 items-center gap-1 whitespace-nowrap text-[13px] font-semibold hover:text-leaf xl:text-sm", light ? "text-forest-foreground" : "text-foreground")}>
                    <ShieldCheck className="h-4 w-4 shrink-0" /> Admin
                  </Link>
                )}
                <Link to={kisanUser ? "/kisan-hub" : "/dashboard"} search={(kisanUser ? { tab: "posts" } : { tab: "ads" }) as never} title={user?.email ?? kisanUser?.Mobile_No ?? undefined} className={cn("flex shrink-0 items-center gap-2 whitespace-nowrap text-[13px] font-semibold hover:text-leaf xl:text-sm", light ? "text-forest-foreground" : "text-foreground")}>
                  <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold", light ? "bg-forest-foreground/20" : "bg-primary/15 text-primary")}>{initial}</span>
                  <span className="hidden xl:inline">My account</span>
                </Link>
                <button onClick={handleSignOut} aria-label="Sign out" className={cn("shrink-0 transition-colors hover:text-leaf", light ? "text-forest-foreground" : "text-foreground")}>
                  <LogOut className="h-4 w-4" />
                </button>
              </span>
            )}
            <Link to="/post-ad" className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground transition-transform hover:scale-105 xl:px-4 xl:py-2 xl:text-sm">
              <Plus className="h-4 w-4 shrink-0" /> <span className="hidden sm:inline">{t("header.postad")}</span>
            </Link>
            <button aria-label="Open menu" onClick={() => setOpen(true)} className={cn("shrink-0 lg:hidden", light ? "text-forest-foreground" : "text-foreground")}>
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-5 pb-2 md:hidden"><LocationPicker light={light} /></div>
      </header>
      {open && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-forest/95 p-6 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <Logo light />
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="text-forest-foreground"><X className="h-7 w-7" /></button>
          </div>
          <nav className="mt-10 flex flex-col gap-5">
            {links.map((l) => (
              <Link key={l.key} to={l.to} search={l.search as never} onClick={() => setOpen(false)} className="font-display text-3xl text-forest-foreground">{t(l.key) === l.key ? l.en : t(l.key)}</Link>
            ))}
            <Link to="/how-it-works" onClick={() => setOpen(false)} className="font-display text-3xl text-forest-foreground">How it works</Link>
          </nav>
          <div className="mt-10"><LanguagePicker light /></div>
          <div className="mt-8 flex flex-col gap-4 border-t border-forest-foreground/20 pt-6">
            {signedIn ? (
              <>
                <Link to={kisanUser ? "/kisan-hub" : "/dashboard"} search={(kisanUser ? { tab: "posts" } : { tab: "ads" }) as never} onClick={() => setOpen(false)} className="flex items-center gap-2 font-display text-2xl text-forest-foreground"><LayoutDashboard className="h-6 w-6" /> My account</Link>
                {me.data?.isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2 font-display text-2xl text-forest-foreground"><ShieldCheck className="h-6 w-6" /> Admin</Link>}
                <button onClick={handleSignOut} className="flex items-center gap-2 font-display text-2xl text-forest-foreground"><LogOut className="h-6 w-6" /> Sign out</button>
              </>
            ) : (
              <Link to="/auth" search={{ redirect: "/" }} onClick={() => setOpen(false)} className="font-display text-2xl text-forest-foreground">{t("header.signin")}</Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
