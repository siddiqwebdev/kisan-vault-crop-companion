import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Heart, Loader2, LogOut, MessageSquare, Package, Plus, Send, User } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/market/ui";
import { AppDownloadButtons } from "@/components/market/AppDownloadButtons";
import { LazyLoadMore, useProgressiveList } from "@/components/market/LazyLoadMore";
import {
  kisanGetChatMessages,
  kisanGetChatSummary,
  kisanGetMyPosts,
  kisanGetWishlist,
  kisanSendChatMessage,
  kisanToggleWishlist,
  kisanUpdateProfile,
} from "@/lib/kisan-api/account.functions";
import { setKisanUser, useKisanSession } from "@/lib/kisan-api/session";
import { cn } from "@/lib/utils";

type HubTab = "posts" | "new" | "wishlist" | "chat" | "profile";

export const Route = createFileRoute("/kisan-hub")({
  validateSearch: (s: Record<string, unknown>) => ({
    tab: (["posts", "new", "wishlist", "chat", "profile"].includes(String(s["tab"])) ? String(s["tab"]) : "posts") as HubTab,
  }),
  head: () => ({
    meta: [
      { title: "Farmer Hub — Posts, Wishlist, Chat & Profile | Kisan Vault" },
      { name: "description", content: "Manage your live Kisan Vault posts, saved wishlist, farmer chat and profile." },
      { property: "og:title", content: "Farmer Hub | Kisan Vault" },
      { property: "og:description", content: "Manage your Kisan Vault posts, wishlist, messages and profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: KisanHubPage,
});

function KisanHubPage() {
  const initial = Route.useSearch();
  const user = useKisanSession();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState<HubTab>(initial.tab);
  const [activeThread, setActiveThread] = useState<{ threadId: number; postId: number; otherId: number } | null>(null);
  const [reply, setReply] = useState("");

  // Profile edit state
  const [name, setName] = useState(user?.Cust_Name || "");
  const [lastName, setLastName] = useState(user?.Cust_Last_Name || "");
  const [email, setEmail] = useState(user?.Email_ID || "");
  const [whatsapp, setWhatsapp] = useState(user?.Whats_App_No || "");
  const [address, setAddress] = useState(user?.Cust_Address || "");

  const custId = user?.Cust_UID ?? 0;
  const myPosts = useQuery({ queryKey: ["kisan-my-posts", custId], queryFn: () => kisanGetMyPosts({ data: { customerId: custId } }), enabled: custId > 0 && tab === "posts", retry: 1 });
  const wishlist = useQuery({ queryKey: ["kisan-wishlist", custId], queryFn: () => kisanGetWishlist({ data: { customerId: custId } }), enabled: custId > 0 && tab === "wishlist", retry: 1 });
  const chats = useQuery({ queryKey: ["kisan-chats", custId], queryFn: () => kisanGetChatSummary({ data: { customerId: custId } }), enabled: custId > 0 && tab === "chat", retry: 1 });
  const messages = useQuery({
    queryKey: ["kisan-chat-msgs", custId, activeThread?.threadId ?? 0],
    queryFn: () => kisanGetChatMessages({ data: { customerId: custId, threadId: activeThread!.threadId } }),
    enabled: custId > 0 && !!activeThread,
  });
  const visibleMyPosts = useProgressiveList(myPosts.data ?? [], 9, 9, tab);
  const visibleWishlist = useProgressiveList(wishlist.data ?? [], 9, 9, tab);
  const removeWishMut = useMutation({
    mutationFn: (postId: number) => kisanToggleWishlist({ data: { customerId: custId, postId, add: false } }),
    onSuccess: () => { toast.success("Removed from wishlist"); qc.invalidateQueries({ queryKey: ["kisan-wishlist"] }); },
  });

  const sendMut = useMutation({
    mutationFn: () => kisanSendChatMessage({ data: { postId: activeThread!.postId, threadId: activeThread!.threadId, buyerId: custId, sellerId: activeThread!.otherId, message: reply } }),
    onSuccess: () => { setReply(""); qc.invalidateQueries({ queryKey: ["kisan-chat-msgs"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const profileMut = useMutation({
    mutationFn: () =>
      kisanUpdateProfile({
        data: {
          Cust_UID: custId,
          Mobile_No: user!.Mobile_No,
          Cust_Name: name,
          Cust_Last_Name: lastName,
          Email_ID: email,
          Gender: user?.Gender || "",
          Whats_App_No: whatsapp,
          Cust_Address: address,
          Pin_Code: user?.Pin_Code || "",
          Country_Code: user?.Country_Code || 33,
          State_Code: user?.State_Code || 0,
          District_Code: user?.District_Code || 0,
          City_Code: user?.City_Code || 0,
          Location_Code: user?.Location_Code || 0,
        },
      }),
    onSuccess: () => {
      setKisanUser({ ...user!, Cust_Name: name, Cust_Last_Name: lastName, Email_ID: email, Whats_App_No: whatsapp, Cust_Address: address });
      toast.success("Profile updated on Kisan Vault");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user) {
    return (
      <PageShell eyebrow="Farmer Hub" title="Sign in with Mobile & PIN" intro="Access your Kisan Vault posts, saved wishlist, farmer chat, and profile.">
        <div className="mx-auto max-w-md px-5 py-16 text-center">
          <Link to="/auth" search={{ redirect: "/kisan-hub" }} className="inline-flex rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">
            Sign in with Mobile & PIN
          </Link>
        </div>
      </PageShell>
    );
  }

  const inputCls = "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary";
  const tabs: { id: HubTab; label: string; icon: typeof Package }[] = [
    { id: "posts", label: "My Posts", icon: Package },
    { id: "new", label: "Post Ad", icon: Plus },
    { id: "wishlist", label: "Wishlist", icon: Heart },
    { id: "chat", label: "Chat", icon: MessageSquare },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <PageShell eyebrow="Kisan Vault Account" title={`Welcome, ${user.Cust_Name || "Farmer"}`} intro={[user.Location_Desc, user.City_Desc, user.State_Desc].filter(Boolean).join(", ") || user.Mobile_No}>
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" onClick={() => setTab(id)} className={cn("inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold", tab === id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { setKisanUser(null); navigate({ to: "/auth", search: { redirect: "/" } }); }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-destructive hover:underline">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>

        {tab === "posts" && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myPosts.isPending ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : myPosts.isError ? (
              <p role="alert" className="col-span-full text-sm text-destructive">{myPosts.error instanceof Error ? myPosts.error.message : "Could not load your posts."}</p>
            ) : !(myPosts.data?.length) ? (
              <div className="col-span-full text-center"><p className="text-sm text-muted-foreground">You have not posted any live listings yet.</p><button type="button" onClick={() => setTab("new")} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-forest"><Plus className="h-4 w-4" /> Post from the app</button></div>
            ) : visibleMyPosts.visibleItems.map((p) => (
              <div key={p.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <div className="flex items-center justify-between text-xs"><span className="font-semibold text-primary">{p.serviceName} · {p.subServiceName}</span><span className="rounded-full bg-muted px-2.5 py-0.5">{p.reviewStatus}</span></div>
                <p className="mt-2 font-semibold">{p.shortDesc || p.subServiceName}</p>
                <p className="mt-1 text-sm font-bold text-primary">{p.callForPrice ? "Call for price" : `₹${p.unitPrice.toLocaleString("en-IN")}`}</p>
                <p className="mt-2 text-xs text-muted-foreground">{p.locationName} · {p.viewsCount} views · {p.wishlistCount} saves</p>
              </div>
            ))}
            <div className="col-span-full">
              <LazyLoadMore hasMore={visibleMyPosts.hasMore} onLoadMore={visibleMyPosts.loadMore} label="Load more posts" />
            </div>
          </div>
        )}

        {tab === "new" && (
          <section className="mt-8 overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8">
            <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
                  <Plus className="h-3.5 w-3.5" /> Post from the app
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">Post your ad in the Kisan Vault app</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                  New ads are created in the app so you can add photos, price and location from your phone. Download it free, sign in with the same mobile number, and your post reaches the Live Market after a quick check.
                </p>
                <div className="mt-6"><AppDownloadButtons /></div>
              </div>
              <ul className="space-y-3 rounded-3xl bg-muted/60 p-5">
                {["Choose Sell or Rent out", "Add up to 8 photos", "Set your price, village and town", "Send it for review"].map((s) => (
                  <li key={s} className="flex items-center gap-3 text-sm font-medium">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Check className="h-3.5 w-3.5" /></span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {tab === "wishlist" && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.isPending ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : wishlist.isError ? (
              <p role="alert" className="col-span-full text-sm text-destructive">{wishlist.error instanceof Error ? wishlist.error.message : "Could not load your wishlist."}</p>
            ) : !(wishlist.data?.length) ? (
              <p className="col-span-full text-sm text-muted-foreground">No saved items in your wishlist yet.</p>
            ) : visibleWishlist.visibleItems.map((p) => (
              <div key={p.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <p className="text-xs font-semibold text-primary">{p.serviceName} · {p.subServiceName}</p>
                <p className="mt-1 font-semibold">{p.shortDesc || p.subServiceName}</p>
                <div className="mt-4 flex items-center justify-between">
                  <Link to="/live-post/$id" params={{ id: String(p.id) }} className="text-xs font-semibold text-primary hover:underline">View listing</Link>
                  <button type="button" onClick={() => removeWishMut.mutate(p.id)} className="text-xs font-semibold text-destructive hover:underline">Remove</button>
                </div>
              </div>
            ))}
            <div className="col-span-full">
              <LazyLoadMore hasMore={visibleWishlist.hasMore} onLoadMore={visibleWishlist.loadMore} label="Load more saved items" />
            </div>
          </div>
        )}

        {tab === "chat" && (
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="space-y-2 rounded-3xl border border-border bg-card p-4">
              <h3 className="px-2 text-sm font-semibold text-muted-foreground">Conversations</h3>
              {chats.isPending ? <Loader2 className="m-4 h-5 w-5 animate-spin text-primary" /> : chats.isError ? (
                <p role="alert" className="p-2 text-sm text-destructive">{chats.error instanceof Error ? chats.error.message : "Could not load chats."}</p>
              ) : !(chats.data?.length) ? (
                <p className="p-2 text-sm text-muted-foreground">No chat threads yet.</p>
              ) : chats.data.map((c) => (
                <button key={c.threadId} type="button" onClick={() => setActiveThread({ threadId: c.threadId, postId: c.postId, otherId: c.custId })} className={cn("w-full rounded-xl p-3 text-left text-sm transition-colors", activeThread?.threadId === c.threadId ? "bg-primary/10" : "hover:bg-muted")}>
                  <p className="font-semibold">{c.custName}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.lastMessage}</p>
                </button>
              ))}
            </div>
            <div className="flex flex-col rounded-3xl border border-border bg-card p-5 lg:col-span-2">
              {!activeThread ? <p className="my-auto text-center text-sm text-muted-foreground">Select a conversation to view messages.</p> : (
                <>
                  <div className="max-h-80 flex-1 space-y-2 overflow-y-auto pr-1">
                    {(messages.data ?? []).map((m) => (
                      <div key={m.id} className={cn("max-w-[80%] rounded-2xl px-4 py-2.5 text-sm", Number(m.createdBy) === custId ? "ml-auto bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
                        {m.text}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={(e) => { e.preventDefault(); if (reply.trim()) sendMut.mutate(); }} className="mt-4 flex gap-2">
                    <input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Type a message..." className={inputCls} />
                    <button type="submit" disabled={sendMut.isPending} className="inline-flex items-center gap-1 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"><Send className="h-4 w-4" /></button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {tab === "profile" && (
          <form onSubmit={(e) => { e.preventDefault(); profileMut.mutate(); }} className="mt-8 max-w-xl space-y-4 rounded-3xl border border-border bg-card p-6">
            <h2 className="text-xl font-bold">Kisan Vault Profile</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input required placeholder="First name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
              <input placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputCls} />
            </div>
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
            <input type="tel" placeholder="WhatsApp number" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className={inputCls} />
            <textarea rows={3} placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
            <button type="submit" disabled={profileMut.isPending} className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">{profileMut.isPending ? "Saving..." : "Save profile"}</button>
          </form>
        )}
      </div>
    </PageShell>
  );
}