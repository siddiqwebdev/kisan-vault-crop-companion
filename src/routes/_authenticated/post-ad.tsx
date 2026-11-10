import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ImagePlus, Loader2, X, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import { PageShell, CategoryFields, LocationFields, emptyLoc, locationLabel, type LocValue } from "@/components/market/ui";
import { taxonomyQuery } from "@/lib/market/hooks";
import { saveListing, getMyListing, getMe } from "@/lib/market/user.functions";
import { PRICE_UNITS } from "@/lib/market/shared";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/post-ad")({
  validateSearch: zodValidator(z.object({ edit: z.string().uuid().optional().catch(undefined) })),
  loader: ({ context }) => context.queryClient.ensureQueryData(taxonomyQuery),
  head: () => ({
    meta: [
      { title: "Post a free ad — Kisan Vault" },
      { name: "description", content: "Sell or rent out your tractor, land, crops or services to farmers near you. Posting is free." },
      { property: "og:title", content: "Post a free ad — Kisan Vault" },
      { property: "og:description", content: "Reach buyers and renters in your district for free." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PostAd,
});

const steps = ["What", "Details", "Location", "Photos & contact"] as const;
type Photo = { path: string; url: string };

function PostAd() {
  const { edit } = Route.useSearch();
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: tax } = useSuspenseQuery(taxonomyQuery);
  const existing = useQuery({ queryKey: ["my-listing", edit], queryFn: () => getMyListing({ data: { id: edit! } }), enabled: !!edit });
  const me = useQuery({ queryKey: ["me", user.id], queryFn: () => getMe() });

  const [step, setStep] = useState(0);
  const [type, setType] = useState<"sale" | "rent">("sale");
  const [cat, setCat] = useState("");
  const [sub, setSub] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("");
  const [specs, setSpecs] = useState<{ k: string; v: string }[]>([{ k: "", v: "" }]);
  const [loc, setLoc] = useState<LocValue>(emptyLoc);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const e = existing.data;
    if (!e) return;
    setType(e.listing_type as "sale" | "rent"); setCat(e.category_id); setSub(e.subcategory_id ?? "");
    setTitle(e.title); setDescription(e.description); setPrice(String(e.price)); setUnit(e.price_unit);
    const sp = Object.entries(e.specs).map(([k, v]) => ({ k, v }));
    setSpecs(sp.length ? sp : [{ k: "", v: "" }]);
    setLoc({ country: e.country_id ?? "", state: e.state_id ?? "", district: e.district_id ?? "", town: e.town_id ?? "", village: e.village_id ?? "" });
    setPhotos(e.photos); setName(e.contact_name); setPhone(e.phone); setWhatsapp(e.whatsapp);
  }, [existing.data]);
  useEffect(() => {
    const p = me.data?.profile;
    if (p && !edit) { setName((n) => n || p.full_name); setPhone((x) => x || p.phone); }
  }, [me.data, edit]);

  async function upload(files: FileList | null) {
    if (!files) return;
    const list = Array.from(files).slice(0, 8 - photos.length);
    setUploading(true);
    try {
      for (const f of list) {
        if (!f.type.startsWith("image/")) { toast.error(`${f.name} is not an image`); continue; }
        if (f.size > 8 * 1024 * 1024) { toast.error(`${f.name} is larger than 8 MB`); continue; }
        const ext = f.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("listing-photos").upload(path, f, { contentType: f.type });
        if (error) { toast.error("Upload failed"); continue; }
        setPhotos((p) => [...p, { path, url: URL.createObjectURL(f) }]);
      }
    } finally { setUploading(false); }
  }

  const valid = [
    !!cat,
    title.trim().length >= 3 && price !== "" && Number(price) >= 0,
    !!loc.state,
    name.trim().length > 0 && phone.trim().length >= 6,
  ];

  async function submit() {
    setSaving(true);
    try {
      const specObj = Object.fromEntries(specs.filter((s) => s.k.trim() && s.v.trim()).map((s) => [s.k.trim(), s.v.trim()]));
      const r = await saveListing({
        data: {
          id: edit, listing_type: type, category_id: cat, subcategory_id: sub || null,
          title, description, price: Number(price), price_unit: unit as "",
          country_id: loc.country || null, state_id: loc.state || null, district_id: loc.district || null, town_id: loc.town || null, village_id: loc.village || null,
          location_label: locationLabel(tax.locations, loc), contact_name: name, phone, whatsapp, specs: specObj,
          photos: photos.map((p) => p.path),
        },
      });
      await qc.invalidateQueries({ queryKey: ["my-listings"] });
      toast.success(edit ? "Ad updated and sent for review" : "Ad submitted! It will go live after a quick review.");
      navigate({ to: "/dashboard", search: { tab: "ads" } });
      return r;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save your ad");
    } finally { setSaving(false); }
  }

  if (edit && existing.isLoading) return <PageShell title="Edit ad"><div className="grid place-items-center py-24"><Loader2 className="h-6 w-6 animate-spin" /></div></PageShell>;

  const input = "w-full rounded-xl border border-border bg-background px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
  return (
    <PageShell eyebrow="Free" title={edit ? "Edit your ad" : "Post a free ad"} intro="New and edited ads are checked by our team before they go live.">
      <div className="mx-auto max-w-3xl px-5 py-10">
        <ol className="mb-8 grid grid-cols-4 gap-2">
          {steps.map((s, i) => (
            <li key={s}>
              <button type="button" disabled={i > step && !valid.slice(0, i).every(Boolean)} onClick={() => setStep(i)} className="w-full text-left">
                <span className={cn("block h-1.5 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
                <span className={cn("mt-2 block text-xs font-semibold", i === step ? "text-primary" : "text-muted-foreground")}>{i + 1}. {s}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-sm font-semibold">I want to</p>
                <div className="grid grid-cols-2 gap-3">
                  {(["sale", "rent"] as const).map((t) => (
                    <button key={t} type="button" onClick={() => setType(t)} className={cn("rounded-2xl border-2 p-4 text-left", type === t ? "border-primary bg-secondary" : "border-border")}>
                      <div className="font-semibold">{t === "sale" ? "Sell" : "Rent out"}</div>
                      <div className="text-xs text-muted-foreground">{t === "sale" ? "One-time sale" : "Per hour, day, acre or year"}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2"><CategoryFields cat={cat} sub={sub} onChange={(c, s) => { setCat(c); setSub(s); }} /></div>
            </div>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <label className="block"><span className="mb-1.5 block text-sm font-semibold">Title</span>
                <input className={input} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Mahindra 575 DI, 2019, 45 HP" /></label>
              <label className="block"><span className="mb-1.5 block text-sm font-semibold">Description</span>
                <textarea className={input} rows={5} maxLength={4000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Condition, usage, what's included…" /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block"><span className="mb-1.5 block text-sm font-semibold">Price (₹)</span>
                  <input className={input} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ""))} placeholder="0" /></label>
                <label className="block"><span className="mb-1.5 block text-sm font-semibold">Price is</span>
                  <select className={input} value={unit} onChange={(e) => setUnit(e.target.value)}>
                    {PRICE_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
                  </select></label>
              </div>
              <div>
                <span className="mb-1.5 block text-sm font-semibold">Key details (optional)</span>
                {specs.map((s, i) => (
                  <div key={i} className="mb-2 flex gap-2">
                    <input className={input} maxLength={60} placeholder="e.g. HP" value={s.k} onChange={(e) => setSpecs((x) => x.map((y, j) => (j === i ? { ...y, k: e.target.value } : y)))} />
                    <input className={input} maxLength={200} placeholder="e.g. 45" value={s.v} onChange={(e) => setSpecs((x) => x.map((y, j) => (j === i ? { ...y, v: e.target.value } : y)))} />
                    <button type="button" aria-label="Remove detail" onClick={() => setSpecs((x) => x.filter((_, j) => j !== i))} className="px-2 text-muted-foreground"><X className="h-4 w-4" /></button>
                  </div>
                ))}
                {specs.length < 10 && <button type="button" onClick={() => setSpecs((x) => [...x, { k: "", v: "" }])} className="flex items-center gap-1 text-sm font-semibold text-primary"><Plus className="h-4 w-4" /> Add detail</button>}
              </div>
            </div>
          )}
          {step === 2 && (
            <div>
              <p className="mb-3 text-sm text-muted-foreground">Pick at least the state. Adding the village helps nearby farmers find you.</p>
              <LocationFields className="!grid-cols-1 sm:!grid-cols-2" value={loc} onChange={setLoc} />
            </div>
          )}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <span className="mb-2 block text-sm font-semibold">Photos ({photos.length}/8)</span>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {photos.map((p, i) => (
                    <div key={p.path} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                      {p.url && <img src={p.url} alt="" className="h-full w-full object-cover" />}
                      {i === 0 && <span className="absolute bottom-1 left-1 rounded bg-background/90 px-1.5 text-[10px] font-semibold">Cover</span>}
                      <button type="button" aria-label="Remove photo" onClick={() => setPhotos((x) => x.filter((y) => y.path !== p.path))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-background/90"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                  {photos.length < 8 && (
                    <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary">
                      {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="flex flex-col items-center gap-1 text-xs font-semibold"><ImagePlus className="h-6 w-6" /> Add photos</span>}
                      <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
                    </label>
                  )}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block"><span className="mb-1.5 block text-sm font-semibold">Your name</span><input className={input} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></label>
                <label className="block"><span className="mb-1.5 block text-sm font-semibold">Phone</span><input className={input} maxLength={30} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91" /></label>
                <label className="block"><span className="mb-1.5 block text-sm font-semibold">WhatsApp (optional)</span><input className={input} maxLength={30} inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="Same as phone" /></label>
              </div>
              <p className="text-xs text-muted-foreground">Your phone number is shown only to signed-in users.</p>
            </div>
          )}

          <div className="mt-8 flex justify-between">
            <button type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold disabled:opacity-40">Back</button>
            {step < 3 ? (
              <button type="button" disabled={!valid[step]} onClick={() => setStep((s) => s + 1)} className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-40">Continue</button>
            ) : (
              <button type="button" disabled={!valid.every(Boolean) || saving || uploading} onClick={submit} className="flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-foreground disabled:opacity-40">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {edit ? "Save changes" : "Submit ad"}
              </button>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
