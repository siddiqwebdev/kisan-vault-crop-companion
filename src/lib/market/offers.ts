import { z } from "zod";

export const offerTargetFields = ["category_id", "subcategory_id", "country_id", "state_id", "district_id", "town_id", "village_id"] as const;
export type OfferTarget = Record<typeof offerTargetFields[number], string | null>;
export const emptyOfferTarget: OfferTarget = { category_id: null, subcategory_id: null, country_id: null, state_id: null, district_id: null, town_id: null, village_id: null };
export const offerTypes = ["all", "promotions", "listings"] as const;
export type OfferFilters = OfferTarget & { offer_type: typeof offerTypes[number] };
export const emptyOfferFilters: OfferFilters = { ...emptyOfferTarget, offer_type: "all" };
const targetShape = { category_id: z.string().uuid().nullable().default(null), subcategory_id: z.string().uuid().nullable().default(null), country_id: z.string().uuid().nullable().default(null), state_id: z.string().uuid().nullable().default(null), district_id: z.string().uuid().nullable().default(null), town_id: z.string().uuid().nullable().default(null), village_id: z.string().uuid().nullable().default(null) };
export const offerFiltersSchema = z.object({ ...targetShape, offer_type: z.enum(offerTypes).default("all") });

export function offerMatchesFilters(offer: OfferTarget & { listing_id: string | null }, filters: OfferFilters) {
  if (filters.offer_type === "promotions" && offer.listing_id) return false;
  if (filters.offer_type === "listings" && !offer.listing_id) return false;
  return offerTargetFields.every((key) => !filters[key] || offer[key] === filters[key]);
}

const httpsUrl = z.string().trim().refine((s) => {
  if (!s) return true;
  try { return new URL(s).protocol === "https:"; } catch { return false; }
}, "Use a full HTTPS link");
export const offerSchema = z.object({
  ...targetShape,
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000),
  badge: z.string().trim().max(40),
  image_url: httpsUrl,
  link_url: httpsUrl,
  listing_id: z.string().uuid().nullable(),
  is_active: z.boolean(),
  starts_at: z.string().datetime({ offset: true }).nullable(),
  ends_at: z.string().datetime({ offset: true }).nullable(),
  sort_order: z.number().int().min(0).max(999),
}).refine((o) => !o.starts_at || !o.ends_at || Date.parse(o.ends_at) > Date.parse(o.starts_at), "End date must be after start date")
  .refine((o) => !o.subcategory_id || !!o.category_id, "Choose a category first")
  .refine((o) => (!o.state_id || !!o.country_id) && (!o.district_id || !!o.state_id) && (!o.town_id || !!o.district_id) && (!o.village_id || !!o.town_id), "Choose parent locations first")
  .refine((o) => !!o.listing_id || !!o.link_url, "Choose a listing or add an offer link");
export type OfferInput = z.infer<typeof offerSchema>;

export function offerIsVisible(o: { is_active: boolean; starts_at: string | null; ends_at: string | null; listing_id: string | null }, listingStatus?: string, now = Date.now()) {
  return o.is_active && (!o.starts_at || Date.parse(o.starts_at) <= now) && (!o.ends_at || Date.parse(o.ends_at) > now) && (!o.listing_id || listingStatus === "approved");
}