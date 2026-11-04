import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, ShoppingBasket, Tractor, Wrench, Map, Landmark, GraduationCap, Timer, Camera, MessagesSquare, Handshake, Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import jcb from "@/assets/jcb.png";
import field from "@/assets/field-band.jpg";
import { testimonials } from "./data";
import { cn } from "@/lib/utils";

export function Promo() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-promo p-8 sm:p-12">
        <div className="relative z-10 max-w-lg text-primary-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/15 px-3 py-1 text-xs font-semibold backdrop-blur"><Timer className="h-3.5 w-3.5" /> Offer ends in 6 days</span>
          <h2 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">JCB Monsoon Offer</h2>
          <p className="mt-3 text-lg opacity-90">Flat <b className="text-accent">20% off</b> on all earth-moving equipment rentals this season.</p>
          <a href="#" className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-transform hover:scale-105">Claim offer <ArrowRight className="h-4 w-4" /></a>
        </div>
        <img src={jcb} alt="Yellow JCB backhoe loader" loading="lazy" width={1024} height={1024} className="pointer-events-none absolute -bottom-10 -right-10 w-72 opacity-40 sm:w-[26rem] sm:opacity-100" />
      </div>
    </section>
  );
}

const eco = [
  { icon: ShoppingBasket, title: "Buy & sell produce", desc: "Sell crops straight to buyers at fair prices. No commission traps.", big: true },
  { icon: Tractor, title: "Rent equipment", desc: "Tractors, harvesters and JCBs by the hour or day." },
  { icon: Wrench, title: "Farm services", desc: "Spraying, ploughing, borewell and more." },
  { icon: Map, title: "Land & lease", desc: "Verified titles and transparent lease terms." },
  { icon: Landmark, title: "Loans & insurance", desc: "Compare Kisan credit and crop cover." },
  { icon: GraduationCap, title: "Learn & grow", desc: "Expert tips in your own language." },
];

export function Ecosystem() {
  return (
    <section className="bg-forest py-24 text-forest-foreground">
      <div className="mx-auto max-w-7xl px-5">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-leaf">One platform</p>
          <h2 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">Your complete agricultural ecosystem</h2>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-4">
          {eco.map(({ icon: Icon, title, desc, big }, idx) => (
            <a key={title} href="#" className={cn("group flex flex-col justify-between rounded-3xl p-6 transition-all hover:-translate-y-1", big ? "bg-leaf text-forest md:col-span-2 md:row-span-2 md:p-10" : "border border-forest-foreground/15 bg-forest-foreground/5 hover:bg-forest-foreground/10", idx === eco.length - 1 && "md:col-span-4")}>
              <div className="flex items-start justify-between">
                <span className={cn("grid place-items-center rounded-2xl", big ? "h-16 w-16 bg-forest text-leaf" : "h-12 w-12 bg-leaf/15 text-leaf")}><Icon className={big ? "h-8 w-8" : "h-6 w-6"} /></span>
                <ArrowUpRight className="h-5 w-5 opacity-60 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              </div>
              <div className="mt-8">
                <h3 className={cn("font-display font-semibold", big ? "text-4xl" : "text-xl")}>{title}</h3>
                <p className={cn("mt-2 text-sm", big ? "max-w-sm text-base text-forest/80" : "text-forest-foreground/70")}>{desc}</p>
              </div>
            </a>
          ))}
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
  return (
    <section className="relative isolate overflow-hidden py-28">
      <img src={field} alt="Farmers walking through green paddy fields at sunset" loading="lazy" width={1920} height={800} className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-forest/60" />
      <div className="mx-auto max-w-4xl px-5 text-center text-forest-foreground">
        <h2 className="font-display text-4xl font-semibold sm:text-6xl">Ready to transform your farming?</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg opacity-90">Join lakhs of farmers already growing smarter with KisanVault.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#" className="rounded-full bg-accent px-7 py-3.5 font-semibold text-accent-foreground transition-transform hover:scale-105">Post a listing</a>
          <a href="#latest" className="rounded-full border border-forest-foreground/50 px-7 py-3.5 font-semibold backdrop-blur hover:bg-forest-foreground/10">Explore marketplace</a>
        </div>
      </div>
    </section>
  );
}
