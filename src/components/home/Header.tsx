import { useEffect, useState } from "react";
import { Menu, MapPin, Sprout, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useComingSoon } from "./ComingSoon";

const links = ["Buy", "Rent", "Sell", "Services", "About", "Contact"];

export function Logo({ light }: { light?: boolean }) {
  return (
    <a href="/" className="flex items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf text-forest">
        <Sprout className="h-5 w-5" />
      </span>
      <span className={cn("font-display text-xl font-semibold tracking-tight", light ? "text-forest-foreground" : "text-foreground")}>
        Kisan<span className="text-leaf">Vault</span>
      </span>
    </a>
  );
}

export function Header() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { open: comingSoon } = useComingSoon();
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);
  const light = !solid;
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
            <a key={l} href="#" onClick={(e) => { e.preventDefault(); comingSoon(`${l} page`); }} className={cn("text-sm font-medium transition-colors hover:text-leaf", light ? "text-forest-foreground/90" : "text-foreground/80")}>{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#" onClick={(e) => { e.preventDefault(); comingSoon("Sign in"); }} className={cn("hidden text-sm font-semibold sm:block", light ? "text-forest-foreground" : "text-foreground")}>Sign in</a>
          <a href="#" onClick={(e) => { e.preventDefault(); comingSoon("Post free ad"); }} className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-transform hover:scale-105">Post free ad</a>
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
            <a key={l} href="#" onClick={(e) => { e.preventDefault(); setOpen(false); comingSoon(`${l} page`); }} className="font-display text-3xl text-forest-foreground">{l}</a>
          ))}
        </nav>
      </div>
    )}
    </>
  );
}
