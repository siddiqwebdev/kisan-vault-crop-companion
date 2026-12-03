import { useState } from "react";
import { ArrowRight, ArrowUpRight, ShoppingBasket, Tractor, Wrench, Map, Landmark, GraduationCap, Timer, Camera, MessagesSquare, Handshake, Play, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getTestimonialVideos } from "./language.functions";
import jcb from "@/assets/jcb.png";
import field from "@/assets/field-band.jpg";
import { cn } from "@/lib/utils";
import wheat from "@/assets/wheat.jpg";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { useLanguage } from "./LanguageProvider";
import { useInView } from "@/components/market/LazyLoadMore";

export function Promo() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-promo p-8 sm:p-12">
        <div className="relative z-10 max-w-lg text-primary-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background/15 px-3 py-1 text-xs font-semibold backdrop-blur"><Timer className="h-3.5 w-3.5" /> {t("promo.ends")}</span>
          <h2 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">{t("promo.title")}</h2>
          <p className="mt-3 text-lg opacity-90">{t("promo.desc")}</p>
          <Link to="/listings" search={{ type: "rent", cat: "equipment" }} className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-transform hover:scale-105">{t("promo.claim")} <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <img src={jcb} alt="Yellow JCB backhoe loader" loading="lazy" decoding="async" width={1024} height={1024} className="pointer-events-none absolute -bottom-10 -right-10 w-72 opacity-40 sm:w-[26rem] sm:opacity-100" />
      </div>
    </section>
  );
}

const eco = [
  { icon: Tractor, titleKey: "eco.rent", descKey: "eco.rentdesc", labelKey: "cat.equipment", tone: "bg-secondary text-primary" },
  { icon: Wrench, titleKey: "eco.services", descKey: "eco.servicesdesc", labelKey: "cat.services", tone: "bg-ember/10 text-ember" },
  { icon: Map, titleKey: "eco.land", descKey: "eco.landdesc", labelKey: "cat.property", tone: "bg-primary/10 text-primary" },
  { icon: Landmark, titleKey: "eco.loans", descKey: "eco.loansdesc", labelKey: "eco.loans", tone: "bg-accent/20 text-accent-foreground" },
];

export function Ecosystem() {
  const { t } = useLanguage();
  return (
    <section aria-labelledby="ecosystem-heading" className="bg-forest py-16 text-forest-foreground sm:py-20">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-semibold text-leaf"><span className="h-2 w-2 rounded-full bg-leaf" /> {t("eco.eyebrow")}</p>
            <h2 id="ecosystem-heading" className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">{t("eco.heading")}</h2>
          </div>
          <p className="max-w-xs text-base leading-relaxed text-forest-foreground/70">{t("eco.side")}</p>
        </div>
        <div className="mt-9 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <article className="group flex overflow-hidden rounded-lg bg-secondary text-secondary-foreground lg:flex-col">
            <div className="relative hidden w-2/5 shrink-0 overflow-hidden sm:block lg:aspect-[2/1] lg:w-full">
              <img src={wheat} alt="Golden wheat crop ready for harvest" loading="lazy" decoding="async" width={1024} height={1024} className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
              <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-md bg-forest px-3 py-2 text-xs font-medium text-forest-foreground"><ShoppingBasket className="h-4 w-4" /> {t("eco.marketplace")}</span>
            </div>
            <div className="flex flex-1 flex-col items-start p-6 sm:p-7">
              <ShoppingBasket className="mb-4 h-7 w-7 text-primary sm:hidden" />
              <h3 className="font-display text-2xl font-semibold sm:text-3xl">{t("eco.buysell")}</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-secondary-foreground/80">{t("eco.buyselldesc")}</p>
              <Button asChild className="mt-6 gap-3 rounded-md px-4" size="lg"><a href="#latest">{t("eco.explore")} <ArrowRight className="h-4 w-4" /></a></Button>
            </div>
          </article>
          <div className="grid gap-4 sm:grid-cols-2">
            {eco.map(({ icon: Icon, titleKey, descKey, labelKey, tone }) => (
              <article key={titleKey} className="rounded-lg border border-forest-foreground/15 bg-card p-6 text-card-foreground">
                <div className="flex items-center justify-between gap-3">
                  <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-lg", tone)}><Icon className="h-5 w-5" /></span>
                  <span className="text-xs font-medium text-muted-foreground">{t(labelKey)}</span>
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold">{t(titleKey)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(descKey)}</p>
              </article>
            ))}
          </div>
          <article className="flex items-center gap-5 overflow-hidden rounded-lg border border-forest-foreground/20 bg-forest-foreground/5 p-6 lg:col-span-2 sm:gap-6">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><GraduationCap className="h-7 w-7" /></span>
            <div className="flex-1">
              <h3 className="font-display text-xl font-semibold">{t("eco.learn")}</h3>
              <p className="mt-1 text-sm leading-relaxed text-forest-foreground/70">{t("eco.learndesc")}</p>
            </div>
            <div className="hidden border-l border-forest-foreground/20 pl-6 text-sm font-medium text-accent sm:block">
              {t("eco.learntag")}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

const steps = [
  { icon: Camera, titleKey: "how.step1", descKey: "how.step1desc" },
  { icon: MessagesSquare, titleKey: "how.step2", descKey: "how.step2desc" },
  { icon: Handshake, titleKey: "how.step3", descKey: "how.step3desc" },
];

export function HowItWorks() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-7xl px-5 py-24">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-leaf">{t("how.eyebrow")}</p>
        <h2 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">{t("how.heading")}</h2>
      </div>
      <div className="mt-14 grid gap-8 md:grid-cols-3">
        {steps.map(({ icon: Icon, titleKey, descKey }, i) => (
          <div key={titleKey} className="relative rounded-3xl bg-card p-8 shadow-soft">
            <span className="absolute right-6 top-4 font-display text-7xl font-semibold text-secondary">0{i + 1}</span>
            <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground"><Icon className="h-6 w-6" /></span>
            <h3 className="relative mt-6 text-xl font-bold">{t(titleKey)}</h3>
            <p className="relative mt-2 text-muted-foreground">{t(descKey)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  const { t } = useLanguage();
  const { ref, inView } = useInView("400px");
  const { data: videos = [] } = useQuery({
    queryKey: ["testimonial-videos"],
    queryFn: () => getTestimonialVideos(),
    enabled: inView,
    staleTime: 5 * 60 * 1000,
  });
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const n = videos.length;
  if (!inView) return <section ref={ref} className="bg-secondary py-24" aria-hidden="true" />;
  if (n === 0) return null;
  const visible = [0, 1, 2].map((k) => videos[(i + k) % n]!);
  const go = (next: number) => {
    setPlaying(null);
    setI(((next % n) + n) % n);
  };
  return (
    <section ref={ref} className="bg-secondary py-24">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">{t("testi.eyebrow")}</p>
            <h2 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">{t("testi.heading")}</h2>
          </div>
          <div className="flex gap-2">
            <button aria-label="Previous" onClick={() => go(i - 1)} className="grid h-11 w-11 place-items-center rounded-full border border-primary text-primary hover:bg-primary hover:text-primary-foreground"><ChevronLeft className="h-5 w-5" /></button>
            <button aria-label="Next" onClick={() => go(i + 1)} className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-forest"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {visible.map((v, k) => (
            <figure key={v.id} className={cn("overflow-hidden rounded-3xl bg-card shadow-soft transition-all duration-500", k === 1 && "shadow-lift md:-translate-y-4", k > 0 && "hidden md:block", k === 0 && "block")}>
              <div className="relative aspect-video bg-forest">
                {playing === v.id ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${v.youtube_id}?autoplay=1&rel=0`}
                    title={v.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full"
                  />
                ) : (
                  <button
                    type="button"
                    aria-label={`Play video: ${v.title}`}
                    onClick={() => setPlaying(v.id)}
                    className="group absolute inset-0 h-full w-full"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${v.youtube_id}/hqdefault.jpg`}
                      alt={v.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-forest/30 transition-colors group-hover:bg-forest/20" />
                    <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-accent-foreground shadow-lift transition-transform group-hover:scale-110">
                      <Play className="ml-1 h-7 w-7 fill-current" />
                    </span>
                  </button>
                )}
              </div>
              <figcaption className="p-5">
                <div className="font-semibold">{v.speaker_name}</div>
                <div className="text-sm text-muted-foreground">{v.speaker_role}</div>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 flex justify-center gap-2">
          {videos.map((v, d) => (
            <button key={v.id} aria-label={`Go to story ${d + 1}`} onClick={() => go(d)} className={cn("h-2 rounded-full transition-all", d === i ? "w-8 bg-primary" : "w-2 bg-primary/30")} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaBand() {
  const { t } = useLanguage();
  return (
    <section className="relative isolate overflow-hidden py-28">
      <img src={field} alt="Farmers walking through green paddy fields at sunset" loading="lazy" decoding="async" width={1920} height={800} className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-forest/60" />
      <div className="mx-auto max-w-4xl px-5 text-center text-forest-foreground">
        <h2 className="font-display text-4xl font-semibold sm:text-6xl">{t("cta.heading")}</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg opacity-90">{t("cta.sub")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/post-ad" className="rounded-full bg-accent px-7 py-3.5 font-semibold text-accent-foreground transition-transform hover:scale-105">{t("cta.post")}</Link>
          <a href="#latest" className="rounded-full border border-forest-foreground/50 px-7 py-3.5 font-semibold backdrop-blur hover:bg-forest-foreground/10">{t("eco.explore")}</a>
        </div>
      </div>
    </section>
  );
}
