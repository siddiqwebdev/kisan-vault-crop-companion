import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Read-only publishable client for public server reads. Call inside handlers only. */
export function publicClient() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const BUCKET = "listing-photos";

/** Sample photos are app URLs ("/..."); uploaded photos are bucket paths that need signing. */
export async function resolvePhotos(client: SupabaseClient<Database>, paths: string[]) {
  const toSign = paths.filter((p) => !p.startsWith("/") && !p.startsWith("http"));
  const signed = new Map<string, string>();
  if (toSign.length) {
    const { data } = await client.storage.from(BUCKET).createSignedUrls(toSign, 60 * 60 * 6);
    for (const row of data ?? []) if (row.path && row.signedUrl) signed.set(row.path, row.signedUrl);
  }
  return paths.map((p) => signed.get(p) ?? (toSign.includes(p) ? "" : p));
}

export const CARD_SELECT =
  "id,title,listing_type,price,price_unit,location_label,category_id,subcategory_id,status,created_at,listing_images(path,sort_order)";

export type CardRow = {
  id: string; title: string; listing_type: string; price: number; price_unit: string; location_label: string;
  category_id: string; subcategory_id: string | null; status: string; created_at: string;
  listing_images: { path: string; sort_order: number }[] | null;
};

export async function toCards(client: SupabaseClient<Database>, rows: CardRow[]) {
  const firsts = rows.map((r) => [...(r.listing_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0]?.path ?? "");
  const urls = await resolvePhotos(client, firsts.filter(Boolean));
  const map = new Map(firsts.filter(Boolean).map((p, i) => [p, urls[i]]));
  return rows.map((r, i) => ({
    id: r.id,
    title: r.title,
    listing_type: r.listing_type as "sale" | "rent",
    price: Number(r.price),
    price_unit: r.price_unit,
    location_label: r.location_label,
    category_id: r.category_id,
    subcategory_id: r.subcategory_id,
    status: r.status as "pending" | "approved" | "rejected" | "sold",
    created_at: r.created_at,
    image: (firsts[i] && map.get(firsts[i])) || null,
  }));
}
