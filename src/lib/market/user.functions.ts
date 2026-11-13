import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { toCards, resolvePhotos, CARD_SELECT, type CardRow } from "./server-client";
import { PAGE_SIZE, type ListingDetail } from "./shared";

import { photoPathsSchema } from "./photos";
import { emptyProfile, profileSchema, validProfileAddress } from "./profile";

const uuid = z.string().uuid();
const optUuid = uuid.optional().or(z.literal("").transform(() => undefined));

const searchSchema = z.object({
  type: z.enum(["sale", "rent"]).optional(),
  cat: z.string().optional(),
  sub: z.string().optional(),
  country: optUuid,
  state: optUuid,
  district: optUuid,
  town: optUuid,
  village: optUuid,
  q: z.string().max(100).optional(),
  min: z.number().min(0).optional(),
  max: z.number().min(0).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).optional(),
  page: z.number().int().min(1).max(500).optional(),
});
export type SearchInput = z.input<typeof searchSchema>;

/** Searching platform data requires a signed-in account. */
export const searchListings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: SearchInput) => searchSchema.parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    let q = sb.from("listings").select(CARD_SELECT, { count: "exact" }).in("status", ["approved"]);
    if (data.type) q = q.eq("listing_type", data.type);
    if (data.cat) {
      const { data: c } = await sb.from("categories").select("id").eq("slug", data.cat).maybeSingle();
      if (c) q = q.eq("category_id", c.id);
      if (c && data.sub) {
        const { data: s } = await sb.from("subcategories").select("id").eq("category_id", c.id).eq("slug", data.sub).maybeSingle();
        if (s) q = q.eq("subcategory_id", s.id);
      }
    }
    for (const lvl of ["country", "state", "district", "town", "village"] as const) {
      const v = data[lvl];
      if (v) q = q.eq(`${lvl}_id`, v);
    }
    if (data.q) {
      const term = data.q.replace(/[%,()]/g, " ").trim();
      if (term) q = q.or(`title.ilike.%${term}%,description.ilike.%${term}%,location_label.ilike.%${term}%`);
    }
    if (data.min != null) q = q.gte("price", data.min);
    if (data.max != null) q = q.lte("price", data.max);
    const sort = data.sort ?? "newest";
    q = sort === "newest" ? q.order("created_at", { ascending: false }) : q.order("price", { ascending: sort === "price_asc" });
    const page = data.page ?? 1;
    q = q.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
    const { data: rows, count, error } = await q;
    if (error) throw new Error("Search failed. Please try again.");
    return { items: await toCards(sb, (rows ?? []) as unknown as CardRow[]), total: count ?? 0, page };
  });

export const getMe = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase: sb, userId } = context;
    const [{ data: profile }, { data: admin }] = await Promise.all([
      sb.from("profiles").select("full_name,phone,village,preferred_language,gender,profession,address,country_id,state_id,district_id,mandal_id,village_id").eq("id", userId).maybeSingle(),
      sb.rpc("has_role", { _user_id: userId, _role: "admin" }),
    ]);
    return {
      userId,
      isAdmin: Boolean(admin),
      profile: profile ?? emptyProfile,
    };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: z.input<typeof profileSchema>) => profileSchema.parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const [{ data: locations, error: locError }, { data: language, error: langError }] = await Promise.all([
      sb.from("locations").select("id,parent_id,level,name"),
      sb.from("languages").select("code").eq("code", data.preferred_language).eq("is_active", true).maybeSingle(),
    ]);
    if (locError || !validProfileAddress(data, locations ?? [])) throw new Error("Select a valid address hierarchy");
    if (langError || !language) throw new Error("Select an available language");
    const village = data.village_id ? locations?.find((l) => l.id === data.village_id)?.name ?? "" : data.village;
    const { error } = await sb.from("profiles").upsert({ id: context.userId, ...data, village, updated_at: new Date().toISOString() });
    if (error) throw new Error("Could not save your profile");
    return { ok: true };
  });

export const getContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: uuid.parse(d.id) }))
  .handler(async ({ data, context }) => {
    const { data: row } = await context.supabase.from("listing_contacts").select("phone,whatsapp").eq("listing_id", data.id).maybeSingle();
    return { phone: row?.phone ?? "", whatsapp: row?.whatsapp || row?.phone || "" };
  });

// ---------- Favorites ----------
export const getFavoriteIds = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("favorites").select("listing_id").eq("user_id", context.userId);
    return (data ?? []).map((r) => r.listing_id);
  });

export const toggleFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; saved: boolean }) => ({ id: uuid.parse(d.id), saved: Boolean(d.saved) }))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const res = data.saved
      ? await sb.from("favorites").upsert({ user_id: context.userId, listing_id: data.id })
      : await sb.from("favorites").delete().eq("user_id", context.userId).eq("listing_id", data.id);
    if (res.error) throw new Error("Could not update saved ads");
    return { saved: data.saved };
  });

export const getFavorites = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const { data: favs } = await sb.from("favorites").select("listing_id").eq("user_id", context.userId).order("created_at", { ascending: false });
    const ids = (favs ?? []).map((f) => f.listing_id);
    if (!ids.length) return [];
    const { data: rows } = await sb.from("listings").select(CARD_SELECT).in("id", ids);
    return toCards(sb, (rows ?? []) as unknown as CardRow[]);
  });

// ---------- My listings ----------
export const getMyListings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const { data: rows } = await sb.from("listings").select(CARD_SELECT + ",reject_reason").eq("user_id", context.userId).order("created_at", { ascending: false });
    const cards = await toCards(sb, (rows ?? []) as unknown as CardRow[]);
    return cards.map((c, i) => ({ ...c, reject_reason: (rows?.[i] as { reject_reason?: string } | undefined)?.reject_reason ?? "" }));
  });

export const getMyListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: uuid.parse(d.id) }))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const { data: row } = await sb.from("listings").select("*, listing_images(path,sort_order), listing_contacts(phone,whatsapp)").eq("id", data.id).eq("user_id", context.userId).maybeSingle();
    if (!row) throw new Error("Ad not found");
    const paths = [...(row.listing_images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((i) => i.path);
    const urls = await resolvePhotos(sb, paths);
    const contact = Array.isArray(row.listing_contacts) ? row.listing_contacts[0] : row.listing_contacts;
    return {
      ...row,
      price: Number(row.price),
      specs: (row.specs ?? {}) as Record<string, string>,
      photos: paths.map((p, i) => ({ path: p, url: urls[i] })),
      phone: contact?.phone ?? "",
      whatsapp: contact?.whatsapp ?? "",
    };
  });

const listingSchema = z.object({
  id: uuid.optional(),
  listing_type: z.enum(["sale", "rent"]),
  category_id: uuid,
  subcategory_id: uuid.nullable(),
  title: z.string().trim().min(3, "Title is too short").max(120),
  description: z.string().trim().max(4000),
  price: z.number().min(0).max(1_000_000_000),
  price_unit: z.enum(["", "day", "hour", "acre", "quintal", "month", "year"]),
  country_id: uuid.nullable(),
  state_id: uuid.nullable(),
  district_id: uuid.nullable(),
  town_id: uuid.nullable(),
  village_id: uuid.nullable(),
  location_label: z.string().trim().max(200),
  contact_name: z.string().trim().min(1, "Contact name is required").max(100),
  phone: z.string().trim().min(6, "Phone number is required").max(30),
  whatsapp: z.string().trim().max(30),
  specs: z.record(z.string().max(60), z.string().max(200)),
  photos: photoPathsSchema,
});
export type ListingInput = z.input<typeof listingSchema>;

export const saveListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: ListingInput) => listingSchema.parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const { id, phone, whatsapp, photos, ...fields } = data;
    // Uploaded photos must live in the caller's own folder (or be sample app URLs already on the ad).
    for (const p of photos) if (!p.startsWith("/") && !p.startsWith(`${context.userId}/`)) throw new Error("Invalid photo");
    let listingId = id;
    if (listingId) {
      const { error } = await sb.from("listings").update(fields).eq("id", listingId).eq("user_id", context.userId);
      if (error) throw new Error("Could not update your ad");
      await sb.from("listing_images").delete().eq("listing_id", listingId);
      await sb.from("listing_contacts").update({ phone, whatsapp }).eq("listing_id", listingId);
    } else {
      const { data: row, error } = await sb.from("listings").insert({ ...fields, user_id: context.userId }).select("id").single();
      if (error || !row) throw new Error("Could not post your ad");
      listingId = row.id;
      await sb.from("listing_contacts").insert({ listing_id: listingId, phone, whatsapp });
    }
    if (!listingId) throw new Error("Could not save your ad");
    if (photos.length) {
      const { error } = await sb.from("listing_images").insert(photos.map((path, i) => ({ listing_id: listingId, path, sort_order: i })));
      if (error) throw new Error("Could not save photos");
    }
    return { id: listingId };
  });

export const markSold = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: uuid.parse(d.id) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("listings").update({ status: "sold" }).eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error("Only live ads can be marked as sold");
    return { ok: true };
  });

export const deleteListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: uuid.parse(d.id) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("listings").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the ad");
    return { ok: true };
  });

// ---------- Messages ----------
export const startConversation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { listingId: string; body: string }) => ({
    listingId: uuid.parse(d.listingId),
    body: z.string().trim().min(1).max(2000).parse(d.body),
  }))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const { data: listing } = await sb.from("listings").select("user_id").eq("id", data.listingId).maybeSingle();
    if (!listing) throw new Error("Ad not found");
    if (listing.user_id === context.userId) throw new Error("This is your own ad");
    let { data: conv } = await sb.from("conversations").select("id").eq("listing_id", data.listingId).eq("buyer_id", context.userId).maybeSingle();
    if (!conv) {
      const res = await sb.from("conversations").insert({ listing_id: data.listingId, buyer_id: context.userId, seller_id: listing.user_id }).select("id").single();
      if (res.error) throw new Error("Could not start a conversation");
      conv = res.data;
    }
    const { error } = await sb.from("messages").insert({ conversation_id: conv.id, sender_id: context.userId, body: data.body });
    if (error) throw new Error("Could not send your message");
    return { conversationId: conv.id };
  });

export const getConversations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const { data } = await sb
      .from("conversations")
      .select("id,listing_id,buyer_id,seller_id,last_message_at,listings(title,contact_name)")
      .order("last_message_at", { ascending: false });
    return (data ?? []).map((c) => {
      const l = Array.isArray(c.listings) ? c.listings[0] : c.listings;
      return {
        id: c.id,
        listing_id: c.listing_id,
        title: l?.title ?? "Ad",
        role: c.buyer_id === context.userId ? ("buyer" as const) : ("seller" as const),
        other: c.buyer_id === context.userId ? l?.contact_name || "Seller" : "Buyer",
        last_message_at: c.last_message_at,
      };
    });
  });

export const getMessages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { conversationId: string }) => ({ conversationId: uuid.parse(d.conversationId) }))
  .handler(async ({ data, context }) => {
    const { data: rows } = await context.supabase
      .from("messages")
      .select("id,sender_id,body,created_at")
      .eq("conversation_id", data.conversationId)
      .order("created_at");
    return (rows ?? []).map((m) => ({ ...m, mine: m.sender_id === context.userId }));
  });

export const sendMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { conversationId: string; body: string }) => ({
    conversationId: uuid.parse(d.conversationId),
    body: z.string().trim().min(1).max(2000).parse(d.body),
  }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("messages").insert({ conversation_id: data.conversationId, sender_id: context.userId, body: data.body });
    if (error) throw new Error("Could not send your message");
    return { ok: true };
  });

export type MyListingDetail = Awaited<ReturnType<typeof getMyListing>>;
export type { ListingDetail };
