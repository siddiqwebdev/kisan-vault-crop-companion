import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/market/ui";
import { OffersWindow, offersQuery } from "@/components/home/OffersWindow";
import { taxonomyQuery } from "@/lib/market/hooks";
import { activeSearchQuery } from "@/lib/kisan-api/search-hooks";

export const Route = createFileRoute("/offers")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(taxonomyQuery),
      context.queryClient.ensureQueryData(offersQuery),
      context.queryClient.ensureQueryData(activeSearchQuery).catch(() => null),
    ]),
  head: () => ({
    meta: [
      { title: "Offers Window — Kisan Vault" },
      { name: "description", content: "Browse current promotions and featured farm listings on Kisan Vault. Search offers by category, type and location." },
      { property: "og:title", content: "Offers Window — Kisan Vault" },
      { property: "og:description", content: "Current promotions and featured listings from farmers near you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OffersPage,
});

function OffersPage() {
  return (
    <PageShell>
      <OffersWindow />
    </PageShell>
  );
}
