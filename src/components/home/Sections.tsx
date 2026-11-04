import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, ShoppingBasket, Tractor, Wrench, Map, Landmark, GraduationCap, Timer, Camera, MessagesSquare, Handshake, Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import jcb from "@/assets/jcb.png";
import field from "@/assets/field-band.jpg";
import { testimonials } from "./data";
import { cn } from "@/lib/utils";
import wheat from "@/assets/wheat.jpg";
import { Button } from "@/components/ui/button";
import { useComingSoon } from "./ComingSoon";

export function Promo() {
  const { open: comingSoon } = useComingSoon();
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-promo p-8 sm:p-12">
        <div className="relative z-10 max-w-lg text-primary-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/15 px-3 py-1 text-xs font-semibold backdrop-blur"><Timer className="h-3.5 w-3.5" /> Offer ends in 6 days</span>
          <h2 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">JCB Monsoon Offer</h2>
          <p className="mt-3 text-lg opacity-90">Flat <b className="text-accent">20% off</b> on all earth-moving equipment rentals this season.</p>
          <a href="#" onClick={(e) => { e.preventDefault(); comingSoon("JCB Monsoon Offer"); }} className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-transform hover:scale-105">Claim offer <ArrowRight className="h-4 w-4" /></a>
        </div>
        <img src={jcb} alt="Yellow JCB backhoe loader" loading="lazy" width={1024} height={1024} className="pointer-events-none absolute -bottom-10 -right-10 w-72 opacity-40 sm:w-[26rem] sm:opacity-100" />
      </div>
    </section>
  );
}

const eco = [
  { icon: Tractor, title: "Rent equipment", desc: "Tractors, harvesters and JCBs by the hour or day.", label: "Equipment", tone: "bg-secondary text-primary" },
  { icon: Wrench, title: "Farm services", desc: "Spraying, ploughing, borewell and more.", label: "Services", tone: "bg-ember/10 text-ember" },
  { icon: Map, title: "Land & lease", desc: "Verified titles and transparent lease terms.", label: "Property", tone: "bg-primary/10 text-primary" },
  { icon: Landmark, title: "Loans & insurance", desc: "Compare Kisan credit and crop cover.", label: "Finance", tone: "bg-accent/20 text-accent-foreground" },
];

export function Ecosystem() {
  return (
    <section aria-labelledby="ecosystem-heading" className="bg-forest py-16 text-forest-foreground sm:py-20">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-semibold text-leaf"><span className="h-2 w-2 rounded-full bg-leaf" /> One platform. Every possibility.</p>
            <h2 id="ecosystem-heading" className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">Your complete<br className="hidden sm:block" /> agricultural ecosystem</h2>
          </div>
          <p className="max-w-xs text-base leading-relaxed text-forest-foreground/70">From your first seed to your next harvest. Everything your farm needs, together.</p>
        </div>
        <div className="mt-9 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <article className="group flex overflow-hidden rounded-lg bg-secondary text-secondary-foreground lg:flex-col">
            <div className="relative hidden w-2/5 shrink-0 overflow-hidden sm:block lg:aspect-[2/1] lg:w-full">
              <img src={wheat} alt="Golden wheat crop ready for harvest" loading="lazy" width={1024} height={1024} className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
              <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-md bg-forest px-3 py-2 text-xs font-medium text-forest-foreground"><ShoppingBasket className="h-4 w-4" /> The marketplace</span>
            </div>
            <div className="flex flex-1 flex-col items-start p-6 sm:p-7">
              <ShoppingBasket className="mb-4 h-7 w-7 text-primary sm:hidden" />
              <h3 className="font-display text-2xl font-semibold sm:text-3xl">Buy & sell produce</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-secondary-foreground/80">Sell crops straight to buyers at fair prices. No commission traps.</p>
              <Button asChild className="mt-6 gap-3 rounded-md px-4" size="lg"><a href="#latest">Explore marketplace <ArrowRight className="h-4 w-4" /></a></Button>
            </div>
          </article>
          <div className="grid gap-4 sm:grid-cols-2">
            {eco.map(({ icon: Icon, title, desc, label, tone }) => (
              <article key={title} className="rounded-lg border border-forest-foreground/15 bg-card p-6 text-card-foreground">
                <div className="flex items-center justify-between gap-3">
                  <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-lg", tone)}><Icon className="h-5 w-5" /></span>
                  <span className="text-xs font-medium text-muted-foreground">{label}</span>
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
              </article>
            ))}
          </div>
          <article className="flex items-center gap-5 overflow-hidden rounded-lg border border-forest-foreground/20 bg-forest-foreground/5 p-6 lg:col-span-2 sm:gap-6">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><GraduationCap className="h-7 w-7" /></span>
            <div className="flex-1">
              <h3 className="font-display text-xl font-semibold">Learn & grow</h3>
              <p className="mt-1 text-sm leading-relaxed text-forest-foreground/70">Expert tips in your own language.</p>
            </div>
            <div className="hidden border-l border-forest-foreground/20 pl-6 text-sm font-medium text-accent sm:block">
              Better knowledge.<br />Better harvests.
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

const steps = [
  { icon: Camera, title: "Post in 60 seconds", desc: "Snap a photo, set your price and go live. It's free." },
  { icon: MessagesSquare, title: "Connect directly", desc: "Chat or call verified buyers and sellers near you." },
  { icon: Handshake, title: "Close the deal", desc: "Meet, inspect and agree on your own terms." },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-leaf">Simple by design</p>
        <h2 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">How KisanVault works</h2>
      </div>
      <div className="mt-14 grid gap-8 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, desc }, i) => (
          <div key={title} className="relative rounded-3xl bg-card p-8 shadow-soft">
            <span className="absolute right-6 top-4 font-display text-7xl font-semibold text-secondary">0{i + 1}</span>
            <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground"><Icon className="h-6 w-6" /></span>
            <h3 className="relative mt-6 text-xl font-bold">{title}</h3>
            <p className="relative mt-2 text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  const [i, setI] = useState(0);
  const n = testimonials.length;
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % n), 6000);
    return () => clearInterval(t);
  }, [n]);
  const visible = [0, 1, 2].map((k) => testimonials[(i + k) % n]!);
  return (
    <section className="bg-secondary py-24">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Real stories</p>
            <h2 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">Voices from the field</h2>
          </div>
          <div className="flex gap-2">
            <button aria-label="Previous" onClick={() => setI((x) => (x - 1 + n) % n)} className="grid h-11 w-11 place-items-center rounded-full border border-primary text-primary hover:bg-primary hover:text-primary-foreground"><ChevronLeft className="h-5 w-5" /></button>
            <button aria-label="Next" onClick={() => setI((x) => (x + 1) % n)} className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-forest"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {visible.map((t, k) => (
            <figure key={t.name} className={cn("flex flex-col justify-between rounded-3xl p-8 transition-all duration-500", k === 1 ? "bg-primary text-primary-foreground shadow-lift md:-translate-y-4" : "bg-card", k > 0 && "hidden md:flex", k === 0 && "flex")}>
              <div>
                <Quote className={cn("h-8 w-8", k === 1 ? "text-accent" : "text-leaf")} />
                <div className="mt-4 flex gap-0.5">{Array.from({ length: 5 }).map((_, s) => <Star key={s} className="h-4 w-4 fill-accent text-accent" />)}</div>
                <blockquote className="mt-4 text-lg leading-relaxed">"{t.quote}"</blockquote>
              </div>
              <figcaption className="mt-8 flex items-center gap-3">
                <span className={cn("grid h-12 w-12 place-items-center rounded-full font-bold", k === 1 ? "bg-accent text-accent-foreground" : "bg-secondary text-primary")}>{t.initials}</span>
                <div>
                  <div className="font-semibold">{t.name}</div>
                  <div className={cn("text-sm", k === 1 ? "opacity-75" : "text-muted-foreground")}>{t.crop} · {t.place}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 flex justify-center gap-2">
          {testimonials.map((_, d) => (
            <button key={d} aria-label={`Go to story ${d + 1}`} onClick={() => setI(d)} className={cn("h-2 rounded-full transition-all", d === i ? "w-8 bg-primary" : "w-2 bg-primary/30")} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaBand() {
  const { open: comingSoon } = useComingSoon();
  return (
    <section className="relative isolate overflow-hidden py-28">
      <img src={field} alt="Farmers walking through green paddy fields at sunset" loading="lazy" width={1920} height={800} className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-forest/60" />
      <div className="mx-auto max-w-4xl px-5 text-center text-forest-foreground">
        <h2 className="font-display text-4xl font-semibold sm:text-6xl">Ready to transform your farming?</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg opacity-90">Join lakhs of farmers already growing smarter with KisanVault.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#" onClick={(e) => { e.preventDefault(); comingSoon("Post a listing"); }} className="rounded-full bg-accent px-7 py-3.5 font-semibold text-accent-foreground transition-transform hover:scale-105">Post a listing</a>
          <a href="#latest" className="rounded-full border border-forest-foreground/50 px-7 py-3.5 font-semibold backdrop-blur hover:bg-forest-foreground/10">Explore marketplace</a>
        </div>
      </div>
    </section>
  );
}
