import { useState } from "react";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { queryOptions, useMutation, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, Phone, MessageCircle, Share2, Clock, ChevronLeft, ChevronRight, Send, Loader2, UserRound, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { PageShell, ListingCardView, SaveButton } from "@/components/market/ui";
import { getListing } from "@/lib/market/public.functions";
import { getContact, startConversation } from "@/lib/market/user.functions";
import { taxonomyQuery } from "@/lib/market/hooks";
import { useSession } from "@/lib/use-session";
import { formatPrice, timeAgo, typeLabel, whatsappLink } from "@/lib/market/shared";
import { cn } from "@/lib/utils";

const listingQuery = (id: string) => queryOptions({ queryKey: ["listing", id], queryFn: () => getListing({ data: { id } }) });

export const Route = createFileRoute("/listings/$id")({
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(taxonomyQuery);
    return context.queryClient.ensureQueryData(listingQuery(params.id));
  },
  head: ({ loaderData }) => {
    const l = loaderData?.listing;
    if (!l) return { meta: [{ title: "Ad unavailable — Kisan Vault" }, { name: "description", content: "This farm listing is currently unavailable on Kisan Vault." }, { property: "og:title", content: "Ad unavailable — Kisan Vault" }, { property: "og:description", content: "This farm listing is currently unavailable on Kisan Vault." }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] };
    const title = `${l.title} — ${formatPrice(l.price, l.price_unit)} | Kisan Vault`;
    const desc = `${typeLabel(l.listing_type)} in ${l.location_label}. ${l.description.slice(0, 120)}`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: () => (
    <PageShell title="Something went wrong"><div className="mx-auto max-w-7xl px-5 py-10"><RetryButton /></div></PageShell>
  ),
  notFoundComponent: () => (
    <PageShell title="Ad not found" intro="This ad may have been removed or is waiting for approval.">
      <div className="mx-auto max-w-7xl px-5 py-10"><Link to="/listings" className="font-semibold text-primary">Browse all ads</Link></div>
    </PageShell>
  ),
  component: ListingPage,
});

function RetryButton() {
  const router = useRouter();
  return <button onClick={() => router.invalidate()} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Try again</button>;
}

function ListingPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(listingQuery(id));
  const { data: tax } = useSuspenseQuery(taxonomyQuery);
  const l = data.listing;
  const [idx, setIdx] = useState(0);
  const cat = tax.categories.find((c) => c.id === l.category_id);
  const sub = tax.subcategories.find((s) => s.id === l.subcategory_id);
  const images = l.images;

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <nav className="text-sm text-muted-foreground">
          <Link to="/listings" className="hover:text-primary">Listings</Link>
          {cat && <> / <Link to="/listings" search={{ cat: cat.slug }} className="hover:text-primary">{cat.name}</Link></>}
          {sub && cat && <> / <Link to="/listings" search={{ cat: cat.slug, sub: sub.slug }} className="hover:text-primary">{sub.name}</Link></>}
        </nav>
        <div className="mt-5 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-muted">
              {images[idx] && <img src={images[idx]} alt={l.title} className="h-full w-full object-cover" />}
              {l.status === "sold" && <span className="absolute left-4 top-4 rounded-full bg-destructive px-3 py-1 text-sm font-semibold text-destructive-foreground">Sold</span>}
              {images.length > 1 && (
                <>
                  <button aria-label="Previous photo" onClick={() => setIdx((i) => (i - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-background/90"><ChevronLeft className="h-5 w-5" /></button>
                  <button aria-label="Next photo" onClick={() => setIdx((i) => (i + 1) % images.length)} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-background/90"><ChevronRight className="h-5 w-5" /></button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {images.map((src, i) => (
                  <button key={src + i} onClick={() => setIdx(i)} className={cn("h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2", i === idx ? "border-primary" : "border-transparent")}>
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            <section className="mt-8">
              <h2 className="font-display text-xl font-bold">About this ad</h2>
              <p className="mt-3 whitespace-pre-line text-foreground/80">{l.description || "No description provided."}</p>
              {Object.keys(l.specs).length > 0 && (
                <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {Object.entries(l.specs).map(([k, v]) => (
                    <div key={k} className="rounded-2xl bg-secondary/60 p-4">
                      <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{k}</dt>
                      <dd className="mt-1 font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">{typeLabel(l.listing_type)}</span>
              <h1 className="mt-3 font-display text-2xl font-bold">{l.title}</h1>
              <div className="mt-2 font-display text-3xl font-extrabold text-primary">{formatPrice(l.price, l.price_unit)}</div>
              <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                <p className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {l.location_label}</p>
                <p className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> Posted {timeAgo(l.created_at)}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <SaveButton id={l.id} className="border border-border" />
                <button
                  aria-label="Share"
                  onClick={async () => {
                    const url = window.location.href;
                    if (navigator.share) await navigator.share({ title: l.title, url }).catch(() => {});
                    else { await navigator.clipboard.writeText(url); toast.success("Link copied"); }
                  }}
                  className="grid h-9 w-9 place-items-center rounded-full border border-border"
                ><Share2 className="h-4 w-4" /></button>
              </div>
            </div>
            <SellerCard listingId={l.id} sellerId={l.user_id} name={l.contact_name} title={l.title} sold={l.status === "sold"} />
            <p className="flex items-start gap-2 rounded-2xl bg-accent/30 p-4 text-xs text-foreground/80">
              <ShieldAlert className="h-4 w-4 shrink-0" /> Safety tip: meet in person and check the item before paying. Never pay in advance to unknown sellers.
            </p>
          </aside>
        </div>

        {data.similar.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold">Similar ads</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {data.similar.map((s) => <ListingCardView key={s.id} l={s} />)}
            </div>
          </section>
        )}
      </div>
    </PageShell>
  );
}

function SellerCard({ listingId, sellerId, name, title, sold }: { listingId: string; sellerId: string; name: string; title: string; sold: boolean }) {
  const { user } = useSession();
  const navigate = useNavigate();
  const [msg, setMsg] = useState(`Hi, is "${title}" still available?`);
  const contact = useQuery({ queryKey: ["contact", listingId, user?.id], queryFn: () => getContact({ data: { id: listingId } }), enabled: !!user });
  const send = useMutation({
    mutationFn: () => startConversation({ data: { listingId, body: msg } }),
    onSuccess: (r) => {
      toast.success("Message sent");
      navigate({ to: "/dashboard", search: { tab: "messages", c: r.conversationId } });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not send"),
  });
  const own = user?.id === sellerId;
  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-secondary text-primary"><UserRound className="h-6 w-6" /></span>
        <div>
          <div className="font-semibold">{name || "Seller"}</div>
          <div className="text-xs text-muted-foreground">Seller</div>
        </div>
      </div>
      {!user ? (
        <Link to="/auth" search={{ redirect: `/listings/${listingId}` }} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">
          <Phone className="h-4 w-4" /> Sign in to contact seller
        </Link>
      ) : own ? (
        <p className="mt-5 rounded-xl bg-secondary p-3 text-sm">This is your ad. Manage it from <Link to="/dashboard" search={{ tab: "ads" }} className="font-semibold text-primary">My account</Link>.</p>
      ) : (
        <div className="mt-5 space-y-2">
          {contact.isLoading ? <Loader2 className="mx-auto h-5 w-5 animate-spin text-primary" /> : contact.data?.phone ? (
            <div className="grid grid-cols-2 gap-2">
              <a href={`tel:${contact.data.phone.replace(/\s/g, "")}`} className="flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-forest"><Phone className="h-4 w-4" /> Call</a>
              <a href={whatsappLink(contact.data.whatsapp, title)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl border border-primary py-3 text-sm font-semibold text-primary hover:bg-secondary"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              <p className="col-span-2 text-center text-sm font-semibold">{contact.data.phone}</p>
            </div>
          ) : null}
          {!sold && (
            <form onSubmit={(e) => { e.preventDefault(); if (msg.trim()) send.mutate(); }} className="pt-2">
              <textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={2000} rows={3} className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
              <button disabled={send.isPending} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-semibold text-accent-foreground disabled:opacity-60">
                {send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send message
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
