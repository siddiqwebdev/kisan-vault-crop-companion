import { createFileRoute } from "@tanstack/react-router";
import { Apple, ArrowUpRight, Building2, Check, Download, Landmark, Play, Smartphone, Stethoscope, Wallet } from "lucide-react";
import { PageShell } from "@/components/market/ui";
import { BrandMark } from "@/components/home/BrandMark";

const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?hl=en_US&id=com.vedyahvasttech.kvt";
const APP_STORE_URL = "https://apps.apple.com/in/app/kisan-vault/id6755686706";

const features = [
  {
    icon: Building2,
    title: "Mandi Rates",
    description: "Check the latest APMC market rate sheets before buying or selling your produce.",
    points: ["Find rates by market or district", "View daily price-sheet images", "Check market and location details"],
  },
  {
    icon: Wallet,
    title: "Farms & Expenses",
    description: "Keep your farm records and day-to-day finances organised in one place.",
    points: ["Save farm and crop details", "Record income and expenses", "Track your current balance"],
  },
  {
    icon: Stethoscope,
    title: "Crop Disease Support",
    description: "Share crop symptoms and key details through the app to seek timely guidance.",
    points: ["Describe pests or crop symptoms", "Add crop age and symptom duration", "Submit a report from your farm"],
  },
  {
    icon: Landmark,
    title: "Temples & Community",
    description: "Discover temple information and stay connected with your local community.",
    points: ["Find temple details near you", "View location information", "Access community updates in the app"],
  },
];

function AppDownloadButtons({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "flex flex-col gap-3 sm:flex-row" : "flex flex-col gap-3 sm:flex-row sm:gap-4"}>
      <a
        href={GOOGLE_PLAY_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Download Kisan Vault on Google Play"
        className="group inline-flex min-w-52 items-center justify-center gap-3 rounded-2xl bg-foreground px-5 py-3 text-background shadow-lift transition-transform hover:-translate-y-0.5"
      >
        <Play className="h-7 w-7 fill-current" aria-hidden="true" />
        <span className="text-left leading-none">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] opacity-75">Get it on</span>
          <span className="mt-1.5 block font-display text-xl font-semibold">Google Play</span>
        </span>
        <ArrowUpRight className="ml-1 h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </a>
      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Download Kisan Vault on the App Store"
        className="group inline-flex min-w-52 items-center justify-center gap-3 rounded-2xl bg-foreground px-5 py-3 text-background shadow-lift transition-transform hover:-translate-y-0.5"
      >
        <Apple className="h-8 w-8" aria-hidden="true" />
        <span className="text-left leading-none">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] opacity-75">Download on the</span>
          <span className="mt-1.5 block font-display text-xl font-semibold">App Store</span>
        </span>
        <ArrowUpRight className="ml-1 h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </a>
    </div>
  );
}

export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: "Kisan Vault App — Mandi Rates & Farmer Tools" },
      { name: "description", content: "Explore Mandi rates, farm records, expense tracking, crop disease support and community tools in the Kisan Vault mobile app." },
      { property: "og:title", content: "Farmer Tools in the Kisan Vault App" },
      { property: "og:description", content: "Download Kisan Vault from Google Play or the App Store to use Mandi, farm, crop care and community tools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ToolsPage,
});

function ToolsPage() {
  return (
    <PageShell
      eyebrow="Kisan Vault mobile app"
      title="More farmer tools, right in your pocket"
      intro="Discover what you can do in the Kisan Vault app, from checking Mandi rates to managing farm records and crop care."
    >
      <div className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
        <section id="download" className="relative isolate overflow-hidden rounded-[2rem] bg-forest px-6 py-8 text-forest-foreground shadow-lift sm:px-10 sm:py-10 lg:px-12">
          <div className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full border-[56px] border-forest-foreground/5" aria-hidden="true" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-forest-foreground/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest">
                <Download className="h-3.5 w-3.5 text-accent" /> Free to download
              </span>
              <h2 className="mt-5 max-w-xl font-display text-3xl font-semibold leading-tight sm:text-4xl">Take your farm tools with you</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-forest-foreground/80 sm:text-base">
                Download the Kisan Vault app to use all the features below on your phone, whenever and wherever you need them.
              </p>
              <div className="mt-7"><AppDownloadButtons /></div>
            </div>

            <div className="mx-auto w-full max-w-sm rounded-[1.75rem] border border-forest-foreground/15 bg-forest-foreground/10 p-4 shadow-lift backdrop-blur-sm">
              <div className="rounded-3xl bg-background p-5 text-foreground">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div className="flex items-center gap-2">
                    <BrandMark className="h-8 w-10" />
                    <div>
                      <p className="font-display text-sm font-bold tracking-wide">KISAN VAULT™</p>
                      <p className="mt-0.5 text-[9px] font-semibold tracking-[0.25em] text-muted-foreground">IT’S OURS</p>
                    </div>
                  </div>
                  <Smartphone className="h-5 w-5 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your farmer toolkit</p>
                <div className="mt-3 space-y-2.5">
                  {features.map(({ icon: Icon, title }) => (
                    <div key={title} className="flex items-center gap-3 rounded-2xl bg-muted/70 px-3.5 py-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4.5 w-4.5" /></span>
                      <span className="text-sm font-semibold">{title}</span>
                      <Check className="ml-auto h-4 w-4 text-primary" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="app-features-heading" className="mt-14 sm:mt-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-leaf">Inside the app</p>
            <h2 id="app-features-heading" className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Four useful tools, one simple app</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">Here is a quick guide to the tools waiting for you in Kisan Vault.</p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {features.map(({ icon: Icon, title, description, points }, index) => (
              <article key={title} className="group rounded-3xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <span className="grid h-13 w-13 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="h-6 w-6" /></span>
                  <span className="font-display text-sm font-semibold text-muted-foreground/60">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                <ul className="mt-5 space-y-3 border-t border-border pt-5">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-foreground/85">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Check className="h-3 w-3" /></span>
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12 rounded-3xl border border-primary/20 bg-primary/5 p-6 text-center sm:p-9">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">Ready to use these tools?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Install the free Kisan Vault app on your Android phone, iPhone or iPad to get started.</p>
          <div className="mt-6 flex justify-center"><AppDownloadButtons compact /></div>
        </section>
      </div>
    </PageShell>
  );
}
