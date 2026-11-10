import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export interface LanguageRow {
  code: string;
  name_english: string;
  name_native: string;
}

export interface TranslationRow {
  key: string;
  language_code: string;
  value: string;
}

export interface TestimonialVideoRow {
  id: string;
  youtube_id: string;
  title: string;
  speaker_name: string;
  speaker_role: string;
}

export const getLanguageData = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const supabasePublic = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false },
    // Opaque sb_ keys aren't JWTs; send only apikey, not the default Authorization bearer.
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const [{ data: languages }, { data: translations }] = await Promise.all([
    supabasePublic.from("languages").select("code, name_english, name_native").eq("is_active", true).order("sort_order"),
    supabasePublic.from("translations").select("key, language_code, value"),
  ]);
  return {
    languages: (languages ?? []) as LanguageRow[],
    translations: (translations ?? []) as TranslationRow[],
  };
});

export const getTestimonialVideos = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const supabasePublic = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const { data } = await supabasePublic
    .from("testimonial_videos")
    .select("id, youtube_id, title, speaker_name, speaker_role")
    .eq("is_active", true)
    .order("sort_order");
  return (data ?? []) as TestimonialVideoRow[];
});
