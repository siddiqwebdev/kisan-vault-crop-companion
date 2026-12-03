import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Check, X, Trash2, Plus, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { PageShell, EmptyState } from "@/components/market/ui";
import { getMe } from "@/lib/market/user.functions";
import { getTaxonomy } from "@/lib/market/public.functions";
import {
  adminListings, setListingStatus, adminOverview, adminAddCategory, adminDeleteCategory,
  adminAddLocation, adminDeleteLocation, adminToggleLanguage, adminAddVideo, adminDeleteVideo, adminDeleteMessage, adminSubscribers, adminDeleteSubscriber,
} from "@/lib/market/admin.functions";
import { formatPrice, timeAgo } from "@/lib/market/shared";
import { cn } from "@/lib/utils";
import { OffersAdmin } from "@/components/market/OffersAdmin";

const sections = ["ads", "offers", "categories", "locations", "languages", "videos", "messages", "subscribers"] as const;

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: zodValidator(z.object({ s: z.enum(sections).catch("ads").default("ads") })),
  head: () => ({
    meta: [
      { title: "Admin — Kisan Vault" },
      { name: "description", content: "Approve ads and manage categories, locations, languages and videos." },
      { property: "og:title", content: "Admin — Kisan Vault" },
      { property: "og:description", content: "Kisan Vault admin panel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { user } = Route.useRouteContext();
  const { s } = Route.useSearch();
  const me = useQuery({ queryKey: ["me", user.id], queryFn: () => getMe() });
  if (me.isLoading) return <PageShell title="Admin"><Loader2 className="mx-auto my-24 h-6 w-6 animate-spin" /></PageShell>;
  if (!me.data?.isAdmin)
    return (
      <PageShell title="Admins only">
        <div className="mx-auto max-w-7xl px-5 py-10"><EmptyState title="You don't have access to this page"><ShieldAlert className="mx-auto my-2 h-6 w-6" /><Link to="/" className="font-semibold text-primary">Go home</Link></EmptyState></div>
      </PageShell>
    );
  return (
    <PageShell eyebrow="Admin" title="Control panel">
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex gap-2 overflow-x-auto">
          {sections.map((x) => (
            <Link key={x} to="/admin" search={{ s: x }} className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-semibold capitalize", s === x ? "bg-primary text-primary-foreground" : "bg-secondary text-primary")}>{x}</Link>
          ))}
        </div>
        <div className="mt-8">
          {s === "ads" && <Ads />}
          {s === "offers" && <OffersAdmin />}
          {s === "categories" && <Categories />}
          {s === "locations" && <Locations />}
          {s === "languages" && <Languages />}
          {s === "videos" && <Videos />}
          {s === "messages" && <ContactMessages />}
          {s === "subscribers" && <Subscribers />}
        </div>
      </div>
    </PageShell>
  );
}

function Ads() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<"pending" | "approved" | "rejected" | "sold">("pending");
  const q = useQuery({ queryKey: ["admin-ads", status], queryFn: () => adminListings({ data: { status } }) });
  const act = useMutation({
    mutationFn: (v: { id: string; status: "approved" | "rejected"; reason?: string }) => setListingStatus({ data: v }),
    onSuccess: (_, v) => { toast.success(v.status === "approved" ? "Ad approved and live" : "Ad rejected"); qc.invalidateQueries({ queryKey: ["admin-ads"] }); qc.invalidateQueries({ queryKey: ["latest"] }); },
    onError: (e) => toast.error(e.message),
  });
  return (
    <div>
      <div className="flex gap-2">
        {(["pending", "approved", "rejected", "sold"] as const).map((x) => (
          <button key={x} onClick={() => setStatus(x)} className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold capitalize", status === x ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{x}</button>
        ))}
      </div>
      {q.isLoading ? <Loader2 className="mx-auto mt-10 h-6 w-6 animate-spin" /> : !q.data?.length ? <div className="mt-6"><EmptyState title={`No ${status} ads`} /></div> : (
        <ul className="mt-6 space-y-3">
          {q.data.map((l) => (
            <li key={l.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
              {l.image && <img src={l.image} alt="" loading="lazy" decoding="async" className="h-20 w-28 shrink-0 rounded-xl object-cover" />}
              <div className="min-w-0 flex-1">
                <Link to="/listings/$id" params={{ id: l.id }} className="font-semibold hover:text-primary">{l.title}</Link>
                <div className="text-sm text-primary">{formatPrice(l.price, l.price_unit)}</div>
                <div className="text-xs text-muted-foreground">{l.contact_name} · {l.location_label} · {timeAgo(l.created_at)}</div>
                <p className="mt-1 line-clamp-2 text-xs text-foreground/70">{l.description}</p>
              </div>
              <div className="flex gap-2">
                {status !== "approved" && <button onClick={() => act.mutate({ id: l.id, status: "approved" })} className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"><Check className="h-3.5 w-3.5" /> Approve</button>}
                {status !== "rejected" && <button onClick={() => { const reason = prompt("Reason for rejecting (shown to the seller)") ?? ""; act.mutate({ id: l.id, status: "rejected", reason }); }} className="flex items-center gap-1 rounded-full border border-destructive px-4 py-2 text-xs font-semibold text-destructive"><X className="h-3.5 w-3.5" /> Reject</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function useTax() {
  return useQuery({ queryKey: ["taxonomy"], queryFn: () => getTaxonomy() });
}
function AddRow({ placeholder, onAdd }: { placeholder: string; onAdd: (v: string) => Promise<unknown> }) {
  const [v, setV] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form onSubmit={async (e) => { e.preventDefault(); if (!v.trim()) return; setBusy(true); try { await onAdd(v.trim()); setV(""); } catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); } finally { setBusy(false); } }} className="flex gap-2">
      <input value={v} maxLength={80} onChange={(e) => setV(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-sm" />
      <button disabled={busy} aria-label="Add" className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-4 w-4" />}</button>
    </form>
  );
}
function DelBtn({ onDel }: { onDel: () => Promise<unknown> }) {
  return <button aria-label="Delete" onClick={async () => { if (!confirm("Delete this?")) return; try { await onDel(); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); } }} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>;
}

function Categories() {
  const qc = useQueryClient();
  const tax = useTax();
  const refresh = () => qc.invalidateQueries({ queryKey: ["taxonomy"] });
  if (!tax.data) return <Loader2 className="mx-auto h-6 w-6 animate-spin" />;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tax.data.categories.map((c) => (
        <div key={c.id} className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between font-semibold">{c.name}<DelBtn onDel={async () => { await adminDeleteCategory({ data: { id: c.id, kind: "category" } }); refresh(); }} /></div>
          <ul className="mt-2 space-y-1 text-sm">
            {tax.data.subcategories.filter((s) => s.category_id === c.id).map((s) => (
              <li key={s.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-2 py-1">{s.name}<DelBtn onDel={async () => { await adminDeleteCategory({ data: { id: s.id, kind: "subcategory" } }); refresh(); }} /></li>
            ))}
          </ul>
          <div className="mt-3"><AddRow placeholder="New sub category" onAdd={async (name) => { await adminAddCategory({ data: { name, parentId: c.id } }); refresh(); }} /></div>
        </div>
      ))}
      <div className="rounded-2xl border border-dashed border-border p-4">
        <p className="mb-2 text-sm font-semibold">Add a category</p>
        <AddRow placeholder="Category name" onAdd={async (name) => { await adminAddCategory({ data: { name } }); refresh(); }} />
      </div>
    </div>
  );
}

const levels = ["country", "state", "district", "town", "village"] as const;
function Locations() {
  const qc = useQueryClient();
  const tax = useTax();
  const [path, setPath] = useState<string[]>([]);
  const refresh = () => qc.invalidateQueries({ queryKey: ["taxonomy"] });
  if (!tax.data) return <Loader2 className="mx-auto h-6 w-6 animate-spin" />;
  const locs = tax.data.locations;
  return (
    <div className="grid gap-3 md:grid-cols-5">
      {levels.map((lvl, i) => {
        const parent = i === 0 ? null : path[i - 1];
        if (i > 0 && !parent) return <div key={lvl} className="rounded-2xl border border-dashed border-border p-4 text-xs text-muted-foreground">Pick a {levels[i - 1]} first</div>;
        const items = locs.filter((l) => l.level === lvl && (i === 0 || l.parent_id === parent));
        return (
          <div key={lvl} className="rounded-2xl border border-border bg-card p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{lvl === "town" ? "Nearest town" : lvl}</p>
            <ul className="max-h-72 space-y-1 overflow-y-auto text-sm">
              {items.map((l) => (
                <li key={l.id} className={cn("flex items-center justify-between rounded-lg px-2 py-1", path[i] === l.id ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>
                  <button className="flex-1 text-left" onClick={() => setPath([...path.slice(0, i), l.id])}>{l.name}</button>
                  <DelBtn onDel={async () => { await adminDeleteLocation({ data: { id: l.id } }); setPath(path.slice(0, i)); refresh(); }} />
                </li>
              ))}
            </ul>
            <div className="mt-2"><AddRow placeholder={`Add ${lvl}`} onAdd={async (name) => { await adminAddLocation({ data: { name, level: lvl, ...(parent ? { parentId: parent } : {}) } }); refresh(); }} /></div>
          </div>
        );
      })}
    </div>
  );
}

function useOverview() {
  return useQuery({ queryKey: ["admin-overview"], queryFn: () => adminOverview() });
}

function Languages() {
  const qc = useQueryClient();
  const o = useOverview();
  if (!o.data) return <Loader2 className="mx-auto h-6 w-6 animate-spin" />;
  return (
    <ul className="max-w-md space-y-2">
      {o.data.languages.map((l) => (
        <li key={l.id} className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
          <span><b>{l.name_native}</b> <span className="text-sm text-muted-foreground">{l.name_english}</span></span>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={l.is_active} onChange={async (e) => { await adminToggleLanguage({ data: { code: l.code, active: e.target.checked } }); qc.invalidateQueries({ queryKey: ["admin-overview"] }); qc.invalidateQueries({ queryKey: ["language-data"] }); }} />
            Shown
          </label>
        </li>
      ))}
    </ul>
  );
}

function Videos() {
  const qc = useQueryClient();
  const o = useOverview();
  const [f, setF] = useState({ url: "", title: "", speaker: "", role: "" });
  const add = useMutation({
    mutationFn: () => adminAddVideo({ data: f }),
    onSuccess: () => { setF({ url: "", title: "", speaker: "", role: "" }); toast.success("Video added"); qc.invalidateQueries({ queryKey: ["admin-overview"] }); },
    onError: (e) => toast.error(e.message),
  });
  if (!o.data) return <Loader2 className="mx-auto h-6 w-6 animate-spin" />;
  const input = "rounded-lg border border-border bg-background px-3 py-2 text-sm";
  return (
    <div className="space-y-6">
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="grid gap-2 rounded-2xl border border-border bg-card p-4 sm:grid-cols-5">
        <input className={cn(input, "sm:col-span-2")} placeholder="YouTube link" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} />
        <input className={input} placeholder="Title" maxLength={80} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <input className={input} placeholder="Farmer name" maxLength={80} value={f.speaker} onChange={(e) => setF({ ...f, speaker: e.target.value })} />
        <input className={input} placeholder="Village / role" maxLength={120} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} />
        <button disabled={add.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground sm:col-span-5">Add video</button>
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {o.data.videos.map((v) => (
          <div key={v.id} className="overflow-hidden rounded-2xl border border-border bg-card">
            <img src={`https://i.ytimg.com/vi/${v.youtube_id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
            <div className="flex items-start justify-between gap-2 p-3 text-sm">
              <div><b>{v.title}</b><div className="text-xs text-muted-foreground">{v.speaker_name} · {v.speaker_role}</div></div>
              <DelBtn onDel={async () => { await adminDeleteVideo({ data: { id: v.id } }); qc.invalidateQueries({ queryKey: ["admin-overview"] }); }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactMessages() {
  const qc = useQueryClient();
  const o = useOverview();
  if (!o.data) return <Loader2 className="mx-auto h-6 w-6 animate-spin" />;
  if (!o.data.messages.length) return <EmptyState title="No contact messages yet" />;
  return (
    <ul className="space-y-3">
      {o.data.messages.map((m) => (
        <li key={m.id} className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between text-sm"><b>{m.name}</b><span className="flex items-center gap-3 text-xs text-muted-foreground">{timeAgo(m.created_at)}<DelBtn onDel={async () => { await adminDeleteMessage({ data: { id: m.id } }); qc.invalidateQueries({ queryKey: ["admin-overview"] }); }} /></span></div>
          <div className="text-xs text-muted-foreground">{[m.email, m.phone].filter(Boolean).join(" · ")}</div>
          <p className="mt-2 whitespace-pre-line text-sm">{m.message}</p>
        </li>
      ))}
    </ul>
  );
}

function Subscribers() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-subscribers"], queryFn: () => adminSubscribers() });
  if (q.isLoading) return <Loader2 className="mx-auto h-6 w-6 animate-spin" />;
  if (!q.data?.length) return <EmptyState title="No subscribers yet" />;
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">{q.data.length} subscribers</p>
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {q.data.map((x) => (
          <li key={x.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <span>{x.email}</span>
            <span className="flex items-center gap-3 text-xs text-muted-foreground">{timeAgo(x.created_at)}<DelBtn onDel={async () => { await adminDeleteSubscriber({ data: { id: x.id } }); qc.invalidateQueries({ queryKey: ["admin-subscribers"] }); }} /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
