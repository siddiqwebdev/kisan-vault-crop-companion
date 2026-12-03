import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/market/ui";
import { taxonomyQuery } from "@/lib/market/hooks";
import jcbImg from "@/assets/jcb.png";
import harvesterImg from "@/assets/harvester.jpg";

export const Route = createFileRoute("/services")({
  loader: ({ context }) => context.queryClient.ensureQueryData(taxonomyQuery),
  head: () => ({
    meta: [
      { title: "Farm services — ploughing, spraying, harvesting | Kisan Vault" },
      { name: "description", content: "Hire ploughing, spraying, borewell, harvesting and transport services from providers near your village." },
      { property: "og:title", content: "Farm services on Kisan Vault" },
      { property: "og:description", content: "Book trusted farm service providers near you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Services,
});

function Services() {
  const { data } = useSuspenseQuery(taxonomyQuery);
  const cat = data.categories.find((c) => c.slug === "services");
  const subs = cat ? data.subcategories.filter((s) => s.category_id === cat.id) : [];
  const equip = data.categories.find((c) => c.slug === "equipment");
  return (
    <PageShell eyebrow="Services" title="Farm services near you" intro="Hire machines with operators, or skilled hands for every stage of the season.">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subs.map((s) => (
            <Link key={s.id} to="/listings" search={{ type: "rent", cat: "services", sub: s.slug }} className="group flex items-center justify-between rounded-3xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift">
              <span className="font-display text-xl font-bold">{s.name}</span>
              <ArrowRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[{ img: jcbImg, title: "Rent machines with operators", sub: equip?.slug }, { img: harvesterImg, title: "Harvesting by the acre", sub: "services" }].map((x) => (
            <Link key={x.title} to="/listings" search={{ type: "rent", cat: x.sub }} className="group relative block overflow-hidden rounded-3xl">
              <img src={x.img} alt="" loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/30 to-transparent" />
              <span className="absolute bottom-5 left-5 font-display text-2xl font-bold text-primary-foreground">{x.title}</span>
            </Link>
          ))}
        </div>
        <div className="mt-12 rounded-3xl bg-forest p-8 text-forest-foreground sm:p-10">
          <h2 className="font-display text-2xl font-bold">Do you offer a farm service?</h2>
          <p className="mt-2 opacity-80">List it for free and get calls from farmers in your district.</p>
          <Link to="/post-ad" className="mt-5 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground">Post your service</Link>
        </div>
      </div>
    </PageShell>
  );
}
