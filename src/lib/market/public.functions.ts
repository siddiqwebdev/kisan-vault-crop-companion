import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { publicClient, resolvePhotos, toCards, CARD_SELECT } from "./server-client";
import type { Category, Subcategory, LocationNode, ListingDetail } from "./shared";
import { contactSchema, newsletterSchema } from "./submissions";

export const getTaxonomy = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const [c, s, l] = await Promise.all([
    sb.from("categories").select("id,slug,name,icon,sort_order").eq("is_active", true).order("sort_order"),
    sb.from("subcategories").select("id,category_id,slug,name,sort_order").order("sort_order"),
    sb.from("locations").select("id,parent_id,level,name,sort_order").order("sort_order").order("name"),
  ]);
  if (c.error || s.error || l.error) throw new Error("Could not load categories and locations");
  return {
    categories: c.data as Category[],
    subcategories: s.data as Subcategory[],
    locations: l.data as LocationNode[],
  };
});

export const getLatestListings = createServerFn({ method: "GET" })
  .validator((d: { limit?: number } | undefined) => ({ limit: Math.min(24, Math.max(1, d?.limit ?? 8)) }))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: rows, error } = await sb
      .from("listings")
      .select(CARD_SELECT)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(data.limit);
    if (error) throw new Error("Could not load listings");
    return toCards(sb, rows ?? []);
  });

export const getCategoryCounts = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const { data, error } = await sb.from("listings").select("category_id").eq("status", "approved");
  if (error) return {} as Record<string, number>;
  const counts: Record<string, number> = {};
  for (const r of data ?? []) counts[r.category_id] = (counts[r.category_id] ?? 0) + 1;
  return counts;
});

export type ListingFilterTarget = {
  listing_type: "sale" | "rent";
  category_id: string | null;
  subcategory_id: string | null;
  country_id: string | null;
  state_id: string | null;
  district_id: string | null;
  town_id: string | null;
  village_id: string | null;
};

export const getActiveListingTargets = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const { data, error } = await sb
    .from("listings")
    .select("listing_type,category_id,subcategory_id,country_id,state_id,district_id,town_id,village_id")
    .eq("status", "approved");
  if (error) return [] as ListingFilterTarget[];
  return (data ?? []) as ListingFilterTarget[];
});

export const getListing = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => ({ id: z.string().uuid().parse(d.id) }))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: row, error } = await sb
      .from("listings")
      .select("*, listing_images(path,sort_order)")
      .eq("id", data.id)
      .in("status", ["approved", "sold"])
      .maybeSingle();
    if (error) throw new Error("Could not load this ad");
    if (!row) throw notFound();
    const paths = [...(row.listing_images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((i) => i.path);
    const images = (await resolvePhotos(sb, paths)).filter(Boolean);
    const { data: similarRows } = await sb
      .from("listings")
      .select(CARD_SELECT)
      .eq("status", "approved")
      .eq("category_id", row.category_id)
      .neq("id", row.id)
      .order("created_at", { ascending: false })
      .limit(4);
    const detail: ListingDetail = {
      id: row.id,
      user_id: row.user_id,
      title: row.title,
      listing_type: row.listing_type as "sale" | "rent",
      price: Number(row.price),
      price_unit: row.price_unit,
      location_label: row.location_label,
      category_id: row.category_id,
      subcategory_id: row.subcategory_id,
      status: row.status as ListingDetail["status"],
      created_at: row.created_at,
      image: images[0] ?? null,
      images,
      description: row.description,
      contact_name: row.contact_name,
      specs: (row.specs ?? {}) as Record<string, string>,
      reject_reason: row.reject_reason,
      country_id: row.country_id,
      state_id: row.state_id,
      district_id: row.district_id,
      town_id: row.town_id,
      village_id: row.village_id,
    };
    return { listing: detail, similar: await toCards(sb, similarRows ?? []) };
  });

export const sendContactMessage = createServerFn({ method: "POST" })
  .validator((d: z.input<typeof contactSchema>) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    // Intentionally public, create-only operation. The validator strips unknown
    // fields before privileged insertion; direct client INSERT grants are revoked.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").insert({
      name: data.name, email: data.email, phone: data.phone, message: data.message,
    });
    if (error) throw new Error("Could not send your message. Please try again.");
    return { ok: true };
  });

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .validator((d: { email: string }) => newsletterSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("newsletter_subscribers").insert({ email: data.email });
    if (error && error.code !== "23505") throw new Error("Could not subscribe. Please try again.");
    return { ok: true };
  });
