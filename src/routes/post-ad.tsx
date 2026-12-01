import { createFileRoute } from "@tanstack/react-router";
import { Camera, Check, Download, MapPin, MessageCircle, Smartphone, Tag, Upload } from "lucide-react";
import { PageShell } from "@/components/market/ui";
import { AppDownloadButtons } from "@/components/market/AppDownloadButtons";
import { BrandMark } from "@/components/home/BrandMark";

const highlights = [
  {
    icon: Tag,
    title: "Sell or rent out",
    description: "List equipment, land, crops or services for a one-time sale, or rent them out by the hour, day, acre or year.",
  },
  {
    icon: Camera,
    title: "Up to 8 photos",
    description: "Add clear photos of what you are offering and pick the best one as the cover of your ad.",
  },
  {
    icon: MapPin,
    title: "Seen by farmers near you",
    description: "Set your village, town and district so nearby buyers and renters find your ad first.",
  },
  {
    icon: MessageCircle,
    title: "Calls and WhatsApp",
    description: "Interested farmers call or message you straight from your ad — no middleman, no commission.",
  },
];

const steps = [
  { icon: Download, title: "Download the app", description: "Get Kisan Vault free on Google Play or the App Store." },
  { icon: Smartphone, title: "Sign in", description: "Use your mobile number and PIN, or register in about a minute." },
  { icon: Upload, title: "Tap Post", description: "Choose Sell or Rent out, then add photos, price and location." },
  { icon: Check, title: "Go live", description: "Our team checks your ad, then it reaches farmers searching nearby." },
];

export const Route = createFileRoute("/post-ad")({
  head: () => ({
    meta: [
      { title: "Post a free ad from the Kisan Vault app" },
      { name: "description", content: "Post your ad in the Kisan Vault app — sell or rent out equipment, land, crops and services with photos, price and location." },
      { property: "og:title", content: "Post your ad in the Kisan Vault app" },
      { property: "og:description", content: "Download Kisan Vault from Google Play or the App Store to post your free ad in a few taps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PostAdPage,
});

function PostAdPage() {
  return (
    <PageShell
      eyebrow="Free to post"
      title="Post your ad from the Kisan Vault app"
      intro="Ads are created and edited in the app, so you can add photos, price and location from your phone — wherever you are."
    >
      <div className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
        <section className="relative isolate overflow-hidden rounded-[2rem] bg-forest px-6 py-8 text-forest-foreground shadow-lift sm:px-10 sm:py-10 lg:px-12">
          <div className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full border-[56px] border-forest-foreground/5" aria-hidden="true" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-forest-foreground/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest">
                <Upload className="h-3.5 w-3.5 text-accent" /> Post in a few taps
              </span>
              <h2 className="mt-5 max-w-xl font-display text-3xl font-semibold leading-tight sm:text-4xl">Your ad, live in minutes</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-forest-foreground/80 sm:text-base">
                Download the free Kisan Vault app, sign in with your mobile number and PIN, and post your ad from your phone. It is free to post, and every ad is checked before it goes live.
              </p>
              <div className="mt-7">
                <AppDownloadButtons />
              </div>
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
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Posting an ad</p>
                <div className="mt-3 space-y-2.5">
                  {steps.map(({ icon: Icon, title }) => (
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

        <section aria-labelledby="post-features-heading" className="mt-14 sm:mt-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-leaf">What you can post</p>
            <h2 id="post-features-heading" className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Everything your ad needs, in one place</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">Here is what you can add to your ad in the app.</p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {highlights.map(({ icon: Icon, title, description }, index) => (
              <article key={title} className="group rounded-3xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <span className="grid h-13 w-13 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="h-6 w-6" /></span>
                  <span className="font-display text-sm font-semibold text-muted-foreground/60">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="post-steps-heading" className="mt-14 sm:mt-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-leaf">How it works</p>
            <h2 id="post-steps-heading" className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Four simple steps</h2>
          </div>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <li key={title} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="h-5 w-5" /></span>
                <p className="mt-4 font-display text-sm font-semibold text-muted-foreground">Step {index + 1}</p>
                <h3 className="mt-1 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12 rounded-3xl border border-primary/20 bg-primary/5 p-6 text-center sm:p-9">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">Ready to post your first ad?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Install the free Kisan Vault app on your Android phone, iPhone or iPad and post in a few taps.</p>
          <div className="mt-6 flex justify-center">
            <AppDownloadButtons compact />
          </div>
        </section>
      </div>
    </PageShell>
  );
}
