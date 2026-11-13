import { z } from "zod";

const httpsUrl = z.string().trim().refine((s) => {
  if (!s) return true;
  try { return new URL(s).protocol === "https:"; } catch { return false; }
}, "Use a full HTTPS link");
export const offerSchema = z.object({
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
  .refine((o) => !!o.listing_id || !!o.link_url, "Choose a listing or add an offer link");
export type OfferInput = z.infer<typeof offerSchema>;

export function offerIsVisible(o: { is_active: boolean; starts_at: string | null; ends_at: string | null; listing_id: string | null }, listingStatus?: string, now = Date.now()) {
  return o.is_active && (!o.starts_at || Date.parse(o.starts_at) <= now) && (!o.ends_at || Date.parse(o.ends_at) > now) && (!o.listing_id || listingStatus === "approved");
}