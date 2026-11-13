// Browser-safe marketplace types and helpers (no server imports).

export type ListingType = "sale" | "rent";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold";

export type Category = { id: string; slug: string; name: string; icon: string; sort_order: number };
export type Subcategory = { id: string; category_id: string; slug: string; name: string; sort_order: number };
export type LocationNode = { id: string; parent_id: string | null; level: "country" | "state" | "district" | "mandal" | "town" | "village"; name: string; sort_order: number };

export type ListingCard = {
  id: string;
  title: string;
  listing_type: ListingType;
  price: number;
  price_unit: string;
  location_label: string;
  category_id: string;
  subcategory_id: string | null;
  status: ListingStatus;
  created_at: string;
  image: string | null;
};

export type ListingDetail = ListingCard & {
  user_id: string;
  description: string;
  contact_name: string;
  specs: Record<string, string>;
  images: string[];
  reject_reason: string;
  country_id: string | null;
  state_id: string | null;
  district_id: string | null;
  town_id: string | null;
  village_id: string | null;
};

export const PRICE_UNITS = [
  { value: "", label: "Total price" },
  { value: "day", label: "per day" },
  { value: "hour", label: "per hour" },
  { value: "acre", label: "per acre" },
  { value: "quintal", label: "per quintal" },
  { value: "month", label: "per month" },
  { value: "year", label: "per year" },
] as const;

export const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

export const PAGE_SIZE = 12;

export function formatPrice(price: number, unit: string) {
  const amount = "₹" + Number(price).toLocaleString("en-IN");
  return unit ? `${amount} / ${unit}` : amount;
}

export function timeAgo(iso: string) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function typeLabel(t: ListingType) {
  return t === "rent" ? "For rent" : "For sale";
}

/** Whether a user may change a listing's status. Mirrors the database trigger. */
export function canChangeStatus(opts: { isAdmin: boolean; from: ListingStatus; to: ListingStatus }) {
  if (opts.isAdmin) return true;
  return opts.from === "approved" && opts.to === "sold";
}

/** Only approved or sold ads are visible to the public. */
export function isPubliclyVisible(status: ListingStatus) {
  return status === "approved" || status === "sold";
}

export function whatsappLink(phone: string, title: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(`Hi, I saw your ad "${title}" on Kisan Vault.`)}`;
}
