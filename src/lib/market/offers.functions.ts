import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { publicClient, CARD_SELECT, toCards, type CardRow } from "./server-client";
import { offerSchema, offerIsVisible, offerFiltersSchema, offerMatchesFilters, offerTargetFields, type OfferInput, type OfferFilters } from "./offers";

async function loadOffers(sb: ReturnType<typeof publicClient>, filters?: OfferFilters) {
  const { data, error } = await sb.from("offers").select("id,title,description,badge,image_url,link_url,listing_id,is_active,starts_at,ends_at,sort_order,category_id,subcategory_id,country_id,state_id,district_id,town_id,village_id").order("sort_order").order("created_at", { ascending: false });
  if (error) throw new Error("Could not load offers");
  const ids = (data ?? []).flatMap((o) => o.listing_id ? [o.listing_id] : []);
  const result = ids.length ? await sb.from("listings").select(`${CARD_SELECT},country_id,state_id,district_id,town_id,village_id`).in("id", ids).eq("status", "approved") : { data: [], error: null };
  if (result.error) throw new Error("Could not load offer listings");
  const cards = await toCards(sb, (result.data ?? []) as unknown as CardRow[]);
  return (data ?? []).map((o) => {
    const linked = result.data?.find((l) => l.id === o.listing_id);
    const targeting = Object.fromEntries(offerTargetFields.map((key) => [key, linked ? linked[key] : o[key]])) as Pick<OfferInput, typeof offerTargetFields[number]>;
    return { ...o, ...targeting, listing: cards.find((l) => l.id === o.listing_id) ?? null };
  }).filter((o) => offerIsVisible(o, o.listing?.status) && (!filters || offerMatchesFilters(o, filters)));
}
export const getOffers = createServerFn({ method: "GET" }).handler(() => loadOffers(publicClient()));
export const searchOffers = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: OfferFilters) => offerFiltersSchema.parse(d))
  .handler(({ data, context }) => loadOffers(context.supabase, data));

async function assertAdmin(context: { supabase: ReturnType<typeof publicClient>; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || !data) throw new Error("Admins only");
}
export const adminOffers = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context);
  const { data, error } = await context.supabase.from("offers").select("*").order("sort_order").order("created_at", { ascending: false });
  if (error) throw new Error("Could not load offers");
  return data ?? [];
});
export const saveOffer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: OfferInput) => offerSchema.parse(d)).handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (data.listing_id) {
      const { data: listing } = await context.supabase.from("listings").select("status,category_id,subcategory_id,country_id,state_id,district_id,town_id,village_id").eq("id", data.listing_id).single();
      if (listing?.status !== "approved") throw new Error("Choose an approved listing");
      for (const key of offerTargetFields) data[key] = listing[key];
    } else {
      if (data.subcategory_id) {
        const { data: sub } = await context.supabase.from("subcategories").select("category_id").eq("id", data.subcategory_id).single();
        if (sub?.category_id !== data.category_id) throw new Error("Choose a subcategory within the selected category");
      }
      const levels = ["country", "state", "district", "town", "village"] as const;
      let parent: string | null = null;
      for (const level of levels) {
        const id = data[`${level}_id`];
        if (!id) continue;
        const { data: location } = await context.supabase.from("locations").select("level,parent_id").eq("id", id).single();
        if (!location || location.level !== level || location.parent_id !== parent) throw new Error("Choose a location within the selected area");
        parent = id;
      }
    }
    const { id, ...values } = data;
    const result = id ? await context.supabase.from("offers").update(values).eq("id", id).select("id").single()
      : await context.supabase.from("offers").insert(values).select("id").single();
    if (result.error) throw new Error("Could not save offer");
    return result.data;
  });
export const deleteOffer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: z.string().uuid().parse(d.id) })).handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("offers").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete offer");
    return { ok: true };
  });