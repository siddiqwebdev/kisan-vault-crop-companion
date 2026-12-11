import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Calendar, Heart, Loader2, MapPin, MessageCircle, Phone, Send, User } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/market/ui";
import { PhotoGallery } from "@/components/market/PhotoGallery";
import { kisanGetPostDetail } from "@/lib/kisan-api/market.functions";
import { kisanSendChatMessage, kisanToggleWishlist } from "@/lib/kisan-api/account.functions";
import { useKisanSession } from "@/lib/kisan-api/session";
import { findCachedKisanPost } from "@/lib/kisan-api/post-cache";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/live-post/$id")({
  head: () => ({
    meta: [
      { title: "Listing details | Kisan Vault" },
      { name: "description", content: "View live farm listing details, photos, and contact the farmer on Kisan Vault." },
      { property: "og:title", content: "Listing details | Kisan Vault" },
      { property: "og:description", content: "View live farm listing details and contact the seller." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LivePostDetailPage,
});

function LivePostDetailPage() {
  const { id } = Route.useParams();
  const recordId = Number(id);
  const kisanUser = useKisanSession();
  const qc = useQueryClient();
  const [msg, setMsg] = useState("");
  const cachedPost = findCachedKisanPost([
    ...qc.getQueriesData({ queryKey: ["kisan-posts"] }),
    ...qc.getQueriesData({ queryKey: ["kisan-wishlist"] }),
  ], recordId);

  const detail = useQuery({
    queryKey: ["kisan-post-detail", recordId, kisanUser?.Cust_UID ?? 0],
    queryFn: () => kisanGetPostDetail({ data: { recordId, customerId: kisanUser?.Cust_UID ?? 0 } }),
    enabled: Number.isInteger(recordId) && recordId > 0,
    retry: 1,
    ...(cachedPost ? { initialData: { post: cachedPost, similar: [] } } : {}),
  });

  const wishlistMut = useMutation({
    mutationFn: (add: boolean) => kisanToggleWishlist({ data: { customerId: kisanUser!.Cust_UID, postId: recordId, add } }),
    onSuccess: (r) => { toast.success(r.message); qc.invalidateQueries({ queryKey: ["kisan-post-detail", recordId] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const chatMut = useMutation({
    mutationFn: () =>
      kisanSendChatMessage({
        data: {
          postId: recordId,
          threadId: 0,
          buyerId: kisanUser!.Cust_UID,
          sellerId: detail.data!.post.custId,
          message: msg.trim(),
        },
      }),
    onSuccess: () => { setMsg(""); toast.success("Message sent to the seller!"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const post = detail.data?.post ?? cachedPost;
  return (
    <PageShell eyebrow={post?.serviceName || "Live Listing"} title={post?.subServiceName || post?.serviceName || "Listing details"} intro={post?.shortDesc || ""}>
      <div className="mx-auto max-w-7xl px-5 py-10">
        <Link to="/live-market" search={{ type: post?.postType ?? "B", cat: 0 }} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to live listings
        </Link>

        {detail.isPending && !post ? (
          <div className="flex justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
        ) : detail.isError && !post ? (
          <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
            <p className="font-medium">Could not load this listing right now.</p>
            <p className="mt-1 text-xs opacity-90">The listing service did not respond. Please retry, or go back and choose another listing.</p>
            <button type="button" onClick={() => detail.refetch()} className="mt-3 rounded-lg bg-destructive px-3.5 py-1.5 text-xs font-semibold text-destructive-foreground">Retry</button>
          </div>
        ) : !post ? (
          <p className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">This listing could not be found.</p>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <PhotoGallery images={post.images} title={post.subServiceName || post.serviceName} />
              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{post.postType === "R" ? "For rent" : "For sale"}</span>
                    <h2 className="mt-3 text-2xl font-bold text-foreground">{post.subServiceName || post.serviceName}</h2>
                    <p className="mt-1 text-2xl font-bold text-primary">
                      {post.callForPrice || !post.unitPrice ? "Call for price" : `₹${post.unitPrice.toLocaleString("en-IN")}${post.qtyType ? ` / ${post.qtyType}` : ""}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!kisanUser) { toast.info("Sign in with Mobile & PIN to save to wishlist."); return; }
                      wishlistMut.mutate(!post.wishlist);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-muted"
                  >
                    <Heart className={cn("h-4 w-4", post.wishlist && "fill-destructive text-destructive")} />
                    {post.wishlist ? "Saved" : "Save"}
                  </button>
                </div>
                {post.shortDesc && <p className="mt-4 whitespace-pre-line text-sm text-foreground/90">{post.shortDesc}</p>}
                <dl className="mt-6 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4 text-primary" /> {[post.locationName, post.cityName, post.farmLocation].filter(Boolean).join(", ") || "India"}</div>
                  {post.availableDate && <div className="flex items-center gap-2 text-muted-foreground"><Calendar className="h-4 w-4 text-primary" /> Available: {post.availableDate}</div>}
                  {post.qtyAvailable > 0 && <div className="text-muted-foreground">Quantity available: <strong className="text-foreground">{post.qtyAvailable}</strong></div>}
                  {post.qualityDesc && <div className="text-muted-foreground">Quality: <strong className="text-foreground">{post.qualityDesc}</strong></div>}
                </dl>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <h3 className="flex items-center gap-2 text-lg font-semibold"><User className="h-5 w-5 text-primary" /> Seller</h3>
                <p className="mt-2 font-semibold text-foreground">{post.sellerName}</p>
                {post.sellerProfession && <p className="text-xs text-muted-foreground">{post.sellerProfession}</p>}
                {post.sellerLocation && <p className="mt-1 text-xs text-muted-foreground">{post.sellerLocation}</p>}
                <div className="mt-4 flex flex-col gap-2.5">
                  {post.mobile && (
                    <a href={`tel:${post.mobile}`} className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-forest">
                      <Phone className="h-4 w-4" /> Call {post.mobile}
                    </a>
                  )}
                  {post.whatsapp && (
                    <a href={`https://wa.me/91${post.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/15">
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <h3 className="text-base font-semibold">Message seller</h3>
                {kisanUser ? (
                  <form onSubmit={(e) => { e.preventDefault(); if (msg.trim()) chatMut.mutate(); }} className="mt-3 space-y-3">
                    <textarea rows={3} required value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Ask about price, availability or delivery..." className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
                    <button type="submit" disabled={chatMut.isPending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-forest disabled:opacity-60">
                      <Send className="h-4 w-4" /> {chatMut.isPending ? "Sending..." : "Send message"}
                    </button>
                  </form>
                ) : (
                  <div className="mt-3 space-y-3 text-sm text-muted-foreground">
                    <p>Sign in with your Mobile & PIN to chat directly with this farmer.</p>
                    <Link to="/auth" search={{ redirect: `/live-post/${id}` }} className="inline-flex rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">Sign in</Link>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </PageShell>
  );
}