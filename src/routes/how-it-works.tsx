import { createFileRoute, Link } from "@tanstack/react-router";
import { UserPlus, Search, PhoneCall, Handshake, Camera, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/market/ui";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How it works — Kisan Vault" },
      { name: "description", content: "Sign up free, search by village, contact sellers directly, and post your own ads in minutes." },
      { property: "og:title", content: "How Kisan Vault works" },
      { property: "og:description", content: "Buy, rent and sell farm essentials in four simple steps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: How,
});

const buyer = [
  { icon: UserPlus, title: "Create a free account", text: "Sign up with email or Google in under a minute." },
  { icon: Search, title: "Search near you", text: "Filter by category, state, district, nearest town and village." },
  { icon: PhoneCall, title: "Contact directly", text: "Call, WhatsApp or message the seller from the ad page." },
  { icon: Handshake, title: "Meet and deal", text: "Inspect in person and agree a fair price. No commission." },
];
const seller = [
  { icon: Camera, title: "Post a free ad", text: "Add photos, price, details and your village." },
  { icon: ShieldCheck, title: "Quick review", text: "Our team checks the ad and makes it live." },
  { icon: PhoneCall, title: "Get calls & messages", text: "Buyers reach you directly. Manage everything from My account." },
  { icon: Handshake, title: "Mark as sold", text: "Close the ad once the deal is done." },
];

function Steps({ items }: { items: typeof buyer }) {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ icon: I, title, text }, i) => (
        <li key={title} className="relative rounded-3xl border border-border bg-card p-6 shadow-soft">
          <span className="absolute right-5 top-5 font-display text-4xl font-extrabold text-secondary">{i + 1}</span>
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground"><I className="h-5 w-5" /></span>
          <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{text}</p>
        </li>
      ))}
    </ol>
  );
}

function How() {
  return (
    <PageShell eyebrow="How it works" title="Simple for every farmer" intro="Four steps to buy or rent, and four steps to sell.">
      <div className="mx-auto max-w-7xl space-y-14 px-5 py-14">
        <section><h2 className="mb-6 font-display text-2xl font-bold">Buying or renting</h2><Steps items={buyer} /></section>
        <section><h2 className="mb-6 font-display text-2xl font-bold">Selling or renting out</h2><Steps items={seller} /></section>
        <div className="flex flex-wrap gap-3">
          <Link to="/listings" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">Start browsing</Link>
          <Link to="/post-ad" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground">Post a free ad</Link>
        </div>
      </div>
    </PageShell>
  );
}
