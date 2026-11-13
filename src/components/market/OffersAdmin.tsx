import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Save, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { adminOffers, saveOffer, deleteOffer } from "@/lib/market/offers.functions";
import { adminListings } from "@/lib/market/admin.functions";
import { CategoryFields, LocationFields } from "./ui";
import { emptyOfferTarget } from "@/lib/market/offers";
import type { OfferInput } from "@/lib/market/offers";

const blank: OfferInput = { ...emptyOfferTarget, title: "", description: "", badge: "", image_url: "", link_url: "", listing_id: null, is_active: true, starts_at: null, ends_at: null, sort_order: 0 };
const input = "w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm";
function localDate(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
export function OffersAdmin() {
  const qc = useQueryClient();
  const [form, setForm] = useState<OfferInput>(blank);
  const [busy, setBusy] = useState(false);
  const save = useServerFn(saveOffer);
  const remove = useServerFn(deleteOffer);
  const offers = useQuery({ queryKey: ["admin-offers"], queryFn: () => adminOffers() });
  const listings = useQuery({ queryKey: ["admin-ads", "approved"], queryFn: () => adminListings({ data: { status: "approved" } }) });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-offers"] }); qc.invalidateQueries({ queryKey: ["offers"] }); };
  return <div className="space-y-8">
    <h2 className="text-2xl font-semibold">Offers Window</h2>
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      try { await save({ data: form }); setForm(blank); refresh(); toast.success("Offer saved"); }
      catch (e) { toast.error(e instanceof Error ? e.message : "Could not save offer"); }
      finally { setBusy(false); }
    }}>
      <label className="space-y-1 text-sm">Offer title<input required className={input} maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
      <label className="space-y-1 text-sm">Badge<input className={input} maxLength={40} value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} /></label>
      <label className="space-y-1 text-sm sm:col-span-2">Offer details<textarea className={input} maxLength={1000} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
      <label className="space-y-1 text-sm">Listing<select className={input} value={form.listing_id ?? ""} onChange={(e) => setForm({ ...form, listing_id: e.target.value || null })}><option value="">Dedicated promotion</option>{listings.data?.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select></label>
      {!form.listing_id && <fieldset className="space-y-3 sm:col-span-2">
        <legend className="mb-2 text-sm font-semibold">Category & location</legend>
        <div className="grid gap-2 sm:grid-cols-2"><CategoryFields cat={form.category_id ?? ""} sub={form.subcategory_id ?? ""} onChange={(cat, sub) => setForm({ ...form, category_id: cat || null, subcategory_id: sub || null })} /></div>
        <LocationFields townLabel="City / Town" value={{ country: form.country_id ?? "", state: form.state_id ?? "", district: form.district_id ?? "", town: form.town_id ?? "", village: form.village_id ?? "" }} onChange={(loc) => setForm({ ...form, country_id: loc.country || null, state_id: loc.state || null, district_id: loc.district || null, town_id: loc.town || null, village_id: loc.village || null })} />
      </fieldset>}
      <label className="space-y-1 text-sm">Offer link<input className={input} type="url" required={!form.listing_id} placeholder="https://" value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} /></label>
      <label className="space-y-1 text-sm">Image link<input className={input} type="url" placeholder="https://" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></label>
      <label className="space-y-1 text-sm">Display order<input className={input} type="number" min={0} max={999} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
      <label className="space-y-1 text-sm">Starts<input className={input} type="datetime-local" value={localDate(form.starts_at)} onChange={(e) => setForm({ ...form, starts_at: e.target.value ? new Date(e.target.value).toISOString() : null })} /></label>
      <label className="space-y-1 text-sm">Ends<input className={input} type="datetime-local" value={localDate(form.ends_at)} onChange={(e) => setForm({ ...form, ends_at: e.target.value ? new Date(e.target.value).toISOString() : null })} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Visible</label>
      <div className="flex gap-2 sm:col-span-2"><Button disabled={busy} type="submit">{busy ? <Loader2 className="animate-spin" /> : <Save />} {form.id ? "Save changes" : "Add offer"}</Button>{form.id && <Button variant="outline" type="button" onClick={() => setForm(blank)}><X />Cancel</Button>}</div>
    </form>
    {offers.isLoading ? <Loader2 className="animate-spin" /> : offers.isError ? <p className="text-destructive">Could not load offers.</p> : !offers.data?.length ? <p className="text-muted-foreground">No offers yet.</p> : <ul className="divide-y divide-border">
      {offers.data.map((o) => <li key={o.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4"><div className="min-w-0"><h3 className="break-words font-semibold">{o.title}</h3><p className="text-xs text-muted-foreground">{o.listing_id ? "Marketplace listing" : "Promotion"} · {o.is_active ? "Visible" : "Hidden"} · Order {o.sort_order}</p></div><div className="flex gap-2"><Button variant="outline" size="icon" aria-label={`Edit ${o.title}`} title="Edit offer" onClick={() => setForm(o)}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${o.title}`} title="Delete offer" onClick={async () => { if (!confirm("Delete this offer?")) return; try { await remove({ data: { id: o.id } }); refresh(); toast.success("Offer deleted"); } catch { toast.error("Could not delete offer"); } }}><Trash2 /></Button></div></li>)}
    </ul>}
  </div>;
}