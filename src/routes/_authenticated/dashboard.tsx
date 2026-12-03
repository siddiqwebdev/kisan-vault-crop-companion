import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2, CheckCircle2, Send, MessageSquare, Tag, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { PageShell, ListingCardView, EmptyState } from "@/components/market/ui";
import { AppDownloadButtons } from "@/components/market/AppDownloadButtons";
import { LazyLoadMore, useProgressiveList } from "@/components/market/LazyLoadMore";
import { getMyListings, getFavorites, getConversations, getMessages, sendMessage, markSold, deleteListing } from "@/lib/market/user.functions";
import { CustomerProfile } from "@/components/market/CustomerProfile";
import { timeAgo } from "@/lib/market/shared";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "ads", label: "My ads" },
  { id: "saved", label: "Saved" },
  { id: "messages", label: "Messages" },
  { id: "profile", label: "Profile" },
] as const;

export const Route = createFileRoute("/_authenticated/dashboard")({
  validateSearch: zodValidator(z.object({
    tab: z.enum(["ads", "saved", "messages", "profile"]).catch("ads").default("ads"),
    c: z.string().uuid().optional().catch(undefined),
  })),
  head: () => ({
    meta: [
      { title: "My account — Kisan Vault" },
      { name: "description", content: "Manage your ads, saved listings, messages and profile on Kisan Vault." },
      { property: "og:title", content: "My account — Kisan Vault" },
      { property: "og:description", content: "Your ads, saved listings and messages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { tab } = Route.useSearch();
  return (
    <PageShell eyebrow="My account" title="Dashboard">
      <div className="mx-auto max-w-7xl px-5 py-8">
        <Link to="/offers" className="group mb-8 flex items-center gap-4 rounded-3xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-secondary text-primary"><Tag className="h-6 w-6" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Offers Window</span>
            <span className="block text-sm text-muted-foreground">Browse current promotions and featured listings, and search offers by category, type and location.</span>
          </span>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
        <div className="flex gap-2 overflow-x-auto border-b border-border">
          {tabs.map((t) => (
            <Link key={t.id} to="/dashboard" search={{ tab: t.id }} className={cn("-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-semibold", tab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>{t.label}</Link>
          ))}
        </div>
        <div className="mt-8">
          {tab === "ads" && <MyAds />}
          {tab === "saved" && <Saved />}
          {tab === "messages" && <Messages />}
          {tab === "profile" && <Profile />}
        </div>
      </div>
    </PageShell>
  );
}

const statusStyle: Record<string, string> = {
  pending: "bg-accent/40 text-accent-foreground",
  approved: "bg-secondary text-primary",
  rejected: "bg-destructive/15 text-destructive",
  sold: "bg-muted text-muted-foreground",
};
const statusText: Record<string, string> = { pending: "Waiting for review", approved: "Live", rejected: "Rejected", sold: "Sold" };

function MyAds() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["my-listings"], queryFn: () => getMyListings() });
  const { visibleItems, hasMore, loadMore } = useProgressiveList(q.data ?? [], 8, 8);
  const refresh = () => { qc.invalidateQueries({ queryKey: ["my-listings"] }); qc.invalidateQueries({ queryKey: ["latest"] }); };
  const sold = useMutation({ mutationFn: (id: string) => markSold({ data: { id } }), onSuccess: () => { toast.success("Marked as sold"); refresh(); }, onError: (e) => toast.error(e.message) });
  const del = useMutation({ mutationFn: (id: string) => deleteListing({ data: { id } }), onSuccess: () => { toast.success("Ad deleted"); refresh(); }, onError: (e) => toast.error(e.message) });
  if (q.isLoading) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />;
  if (!q.data?.length) return <EmptyState title="You haven't posted any ads yet"><Link to="/post-ad" className="font-semibold text-primary">Post your first ad from the app</Link></EmptyState>;
  return (
    <>
      <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">Post or edit ads from the Kisan Vault app</p>
          <p className="mt-1 text-sm text-muted-foreground">Download the free app to add a new ad or update an existing one.</p>
        </div>
        <AppDownloadButtons compact />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {visibleItems.map((l) => (
        <ListingCardView key={l.id} l={l} footer={
          <div className="space-y-2">
            <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold", statusStyle[l.status])}>{statusText[l.status]}</span>
            {l.status === "rejected" && l.reject_reason && <p className="text-xs text-destructive">Reason: {l.reject_reason}</p>}
            <div className="flex gap-3 text-xs font-semibold">
              {l.status === "approved" && <button onClick={() => sold.mutate(l.id)} className="flex items-center gap-1 text-foreground/70"><CheckCircle2 className="h-3.5 w-3.5" /> Mark sold</button>}
              <button onClick={() => { if (confirm("Delete this ad permanently?")) del.mutate(l.id); }} className="ml-auto flex items-center gap-1 text-destructive"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
            </div>
          </div>
        } />
      ))}
      </div>
      <LazyLoadMore hasMore={hasMore} onLoadMore={loadMore} label="Load more ads" />
    </>
  );
}

function Saved() {
  const q = useQuery({ queryKey: ["favorites"], queryFn: () => getFavorites() });
  const { visibleItems, hasMore, loadMore } = useProgressiveList(q.data ?? [], 8, 8);
  if (q.isLoading) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />;
  if (!q.data?.length) return <EmptyState title="No saved ads">Tap the heart on any ad to save it here.</EmptyState>;
  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{visibleItems.map((l) => <ListingCardView key={l.id} l={l} />)}</div>
      <LazyLoadMore hasMore={hasMore} onLoadMore={loadMore} label="Load more saved ads" />
    </>
  );
}

function Messages() {
  const { c } = Route.useSearch();
  const navigate = useNavigate();
  const convs = useQuery({ queryKey: ["conversations"], queryFn: () => getConversations(), refetchInterval: 10_000 });
  const active = c ?? convs.data?.[0]?.id;
  if (convs.isLoading) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />;
  if (!convs.data?.length) return <EmptyState title="No messages yet">When you message a seller, or a buyer messages you, it shows up here.</EmptyState>;
  return (
    <div className="grid overflow-hidden rounded-3xl border border-border bg-card md:grid-cols-[300px_1fr]">
      <ul className="max-h-[560px] overflow-y-auto border-b border-border md:border-b-0 md:border-r">
        {convs.data.map((cv) => (
          <li key={cv.id}>
            <button onClick={() => navigate({ to: "/dashboard", search: { tab: "messages", c: cv.id } })} className={cn("w-full px-4 py-3 text-left hover:bg-muted", active === cv.id && "bg-secondary")}>
              <div className="line-clamp-1 text-sm font-semibold">{cv.title}</div>
              <div className="flex justify-between text-xs text-muted-foreground"><span>{cv.role === "buyer" ? `To ${cv.other}` : "From a buyer"}</span><span>{timeAgo(cv.last_message_at)}</span></div>
            </button>
          </li>
        ))}
      </ul>
      {active ? <Thread id={active} listingId={convs.data.find((x) => x.id === active)?.listing_id} /> : null}
    </div>
  );
}

function Thread({ id, listingId }: { id: string; listingId?: string | undefined }) {
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const msgs = useQuery({ queryKey: ["messages", id], queryFn: () => getMessages({ data: { conversationId: id } }), refetchInterval: 4000 });
  const send = useMutation({
    mutationFn: () => sendMessage({ data: { conversationId: id, body } }),
    onSuccess: () => { setBody(""); qc.invalidateQueries({ queryKey: ["messages", id] }); qc.invalidateQueries({ queryKey: ["conversations"] }); },
    onError: (e) => toast.error(e.message),
  });
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.data?.length]);
  return (
    <div className="flex h-[560px] flex-col">
      {listingId && <Link to="/listings/$id" params={{ id: listingId }} className="border-b border-border px-5 py-3 text-sm font-semibold text-primary">View ad</Link>}
      <div className="flex-1 space-y-2 overflow-y-auto p-5">
        {msgs.data?.map((m) => (
          <div key={m.id} className={cn("max-w-[80%] rounded-2xl px-4 py-2 text-sm", m.mine ? "ml-auto bg-primary text-primary-foreground" : "bg-muted")}>
            <p className="whitespace-pre-line">{m.body}</p>
            <p className={cn("mt-0.5 text-[10px]", m.mine ? "text-primary-foreground/70" : "text-muted-foreground")}>{timeAgo(m.created_at)}</p>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (body.trim()) send.mutate(); }} className="flex gap-2 border-t border-border p-3">
        <input value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} placeholder="Type a message…" className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-primary" />
        <button disabled={send.isPending} aria-label="Send" className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">{send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}</button>
      </form>
    </div>
  );
}

function Profile() {
  const { user } = Route.useRouteContext();
  return <CustomerProfile user={user} />;
}
