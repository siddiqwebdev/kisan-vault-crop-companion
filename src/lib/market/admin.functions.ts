import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { toCards, CARD_SELECT, type CardRow } from "./server-client";

type Ctx = { supabase: import("@supabase/supabase-js").SupabaseClient<import("@/integrations/supabase/types").Database>; userId: string };

async function assertAdmin(ctx: Ctx) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (!data) throw new Error("Admins only");
}
const uuid = z.string().uuid();

export const adminListings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { status: "pending" | "approved" | "rejected" | "sold" }) => ({ status: z.enum(["pending", "approved", "rejected", "sold"]).parse(d.status) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: rows } = await context.supabase.from("listings").select(CARD_SELECT + ",contact_name,description").eq("status", data.status).order("created_at", { ascending: false }).limit(100);
    const cards = await toCards(context.supabase, (rows ?? []) as unknown as CardRow[]);
    return cards.map((c, i) => {
      const r = rows?.[i] as { contact_name?: string; description?: string } | undefined;
      return { ...c, contact_name: r?.contact_name ?? "", description: r?.description ?? "" };
    });
  });

export const setListingStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; status: "approved" | "rejected"; reason?: string }) => ({
    id: uuid.parse(d.id),
    status: z.enum(["approved", "rejected"]).parse(d.status),
    reason: z.string().trim().max(300).parse(d.reason ?? ""),
  }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("listings").update({ status: data.status, reject_reason: data.status === "rejected" ? data.reason : "" }).eq("id", data.id);
    if (error) throw new Error("Could not update the ad");
    return { ok: true };
  });

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const sb = context.supabase;
    const [msgs, langs, vids] = await Promise.all([
      sb.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100),
      sb.from("languages").select("*").order("sort_order"),
      sb.from("testimonial_videos").select("*").order("sort_order"),
    ]);
    return { messages: msgs.data ?? [], languages: langs.data ?? [], videos: vids.data ?? [] };
  });

const nameSchema = z.string().trim().min(1).max(80);
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const adminAddCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { name: string; parentId?: string }) => ({ name: nameSchema.parse(d.name), parentId: d.parentId ? uuid.parse(d.parentId) : undefined }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const sb = context.supabase;
    const res = data.parentId
      ? await sb.from("subcategories").insert({ category_id: data.parentId, name: data.name, slug: slugify(data.name), sort_order: 99 })
      : await sb.from("categories").insert({ name: data.name, slug: slugify(data.name), sort_order: 99 });
    if (res.error) throw new Error("Could not add. The name may already exist.");
    return { ok: true };
  });

export const adminDeleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; kind: "category" | "subcategory" }) => ({ id: uuid.parse(d.id), kind: z.enum(["category", "subcategory"]).parse(d.kind) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const res = await context.supabase.from(data.kind === "category" ? "categories" : "subcategories").delete().eq("id", data.id);
    if (res.error) throw new Error("Can't delete: ads still use it.");
    return { ok: true };
  });

const levels = ["country", "state", "district", "town", "village"] as const;
export const adminAddLocation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { name: string; level: (typeof levels)[number]; parentId?: string }) => ({
    name: nameSchema.parse(d.name),
    level: z.enum(levels).parse(d.level),
    parentId: d.parentId ? uuid.parse(d.parentId) : null,
  }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (data.level !== "country" && !data.parentId) throw new Error("Pick the parent first");
    const { error } = await context.supabase.from("locations").insert({ name: data.name, level: data.level, parent_id: data.parentId, sort_order: 99 });
    if (error) throw new Error("Could not add location");
    return { ok: true };
  });

export const adminDeleteLocation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: uuid.parse(d.id) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("locations").delete().eq("id", data.id);
    if (error) throw new Error("Can't delete: ads still use this place.");
    return { ok: true };
  });

export const adminToggleLanguage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { code: string; active: boolean }) => ({ code: z.string().max(10).parse(d.code), active: Boolean(d.active) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("languages").update({ is_active: data.active }).eq("code", data.code);
    if (error) throw new Error("Could not update language");
    return { ok: true };
  });

const ytId = (s: string) => {
  const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : /^[A-Za-z0-9_-]{11}$/.test(s) ? s : null;
};
export const adminAddVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { url: string; title: string; speaker: string; role: string }) => {
    const id = ytId(d.url.trim());
    if (!id) throw new Error("Paste a valid YouTube link");
    return { youtube_id: id, title: nameSchema.parse(d.title), speaker_name: z.string().trim().max(80).parse(d.speaker), speaker_role: z.string().trim().max(120).parse(d.role) };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("testimonial_videos").insert({ ...data, sort_order: 99, is_active: true });
    if (error) throw new Error("Could not add video");
    return { ok: true };
  });

export const adminDeleteVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: uuid.parse(d.id) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("testimonial_videos").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete video");
    return { ok: true };
  });

export const adminDeleteMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: uuid.parse(d.id) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await context.supabase.from("contact_messages").delete().eq("id", data.id);
    return { ok: true };
  });

export const adminSubscribers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase.from("newsletter_subscribers").select("id,email,created_at").order("created_at", { ascending: false }).limit(1000);
    return data ?? [];
  });

export const adminDeleteSubscriber = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: uuid.parse(d.id) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await context.supabase.from("newsletter_subscribers").delete().eq("id", data.id);
    return { ok: true };
  });
