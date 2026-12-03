import { createFileRoute, Link } from "@tanstack/react-router";
import { HandCoins, Users, Sprout, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/market/ui";
import fieldImg from "@/assets/field-band.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About us — Kisan Vault" },
      { name: "description", content: "Kisan Vault connects farmers directly with buyers, suppliers and service providers. Fair pricing, no middlemen." },
      { property: "og:title", content: "About Kisan Vault" },
      { property: "og:description", content: "Fair pricing. No middlemen. Sustainable livelihoods." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: About,
});

const values = [
  { icon: HandCoins, title: "Fair pricing", text: "Farmers deal directly with buyers and renters, so more of every rupee stays in the village." },
  { icon: Users, title: "No middlemen", text: "Call, WhatsApp or message the other person directly. No commission on your deal." },
  { icon: Sprout, title: "Sustainable livelihoods", text: "Idle tractors and land earn all season, and small farmers get machines they couldn't buy." },
  { icon: ShieldCheck, title: "Reviewed ads", text: "Every ad is checked by our team before it goes live, to keep the marketplace honest." },
];

function About() {
  return (
    <PageShell eyebrow="About us" title="It's ours — a marketplace built for farmers" intro="Fair Pricing. No Middlemen. Sustainable Livelihoods.">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="space-y-4 text-lg text-foreground/80">
            <p>Kisan Vault empowers farmers by connecting them directly with suppliers, buyers and service providers in their own district.</p>
            <p>Whether you want to sell your harvest, rent out a tractor, lease land or hire a sprayer, Kisan Vault puts you in touch with the right people — in your language.</p>
            <Link to="/post-ad" className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">Post a free ad</Link>
          </div>
          <img src={fieldImg} alt="Green farm fields" loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift" />
        </div>
        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ icon: I, title, text }) => (
            <div key={title} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary"><I className="h-5 w-5" /></span>
              <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
