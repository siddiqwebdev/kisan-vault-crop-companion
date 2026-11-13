import { describe, expect, it, vi, beforeEach } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { resolvePhotos } from "@/lib/market/server-client";

const { privilegedSign } = vi.hoisted(() => ({ privilegedSign: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { storage: { from: () => ({ createSignedUrls: privilegedSign }) } } }));
function client(rows: { path: string; listings: { user_id: string } }[], error: unknown = null) {
  return { storage: { from: () => ({ createSignedUrls: async () => ({ data: [] }) }) }, from: () => ({ select: () => ({ in: async () => ({ data: rows, error }) }) }) } as unknown as SupabaseClient<Database>;
}
describe("Listing photo access", () => {
  beforeEach(() => { privilegedSign.mockReset(); privilegedSign.mockResolvedValue({ data: [{ path: "owner/photo.jpg", signedUrl: "https://photo.example/signed" }] }); });
  it("signs only RLS-visible photos in the listing owner's folder", async () => {
    const result = await resolvePhotos(client([{ path: "owner/photo.jpg", listings: { user_id: "owner" } }]), ["owner/photo.jpg"]);
    expect(result).toEqual(["https://photo.example/signed"]);
    expect(privilegedSign).toHaveBeenCalledWith(["owner/photo.jpg"], 900);
  });
  it("does not sign unrelated or invisible paths", async () => {
    expect(await resolvePhotos(client([]), ["other/private.jpg"])).toEqual([""]);
    expect(privilegedSign).not.toHaveBeenCalled();
  });
  it("rejects a photo reference to another user's folder", async () => {
    expect(await resolvePhotos(client([{ path: "other/private.jpg", listings: { user_id: "owner" } }]), ["other/private.jpg"])).toEqual([""]);
    expect(privilegedSign).not.toHaveBeenCalled();
  });
  it("fails closed when visibility lookup fails", async () => {
    await resolvePhotos(client([], new Error("unavailable")), ["owner/photo.jpg"]);
    expect(privilegedSign).not.toHaveBeenCalled();
  });
});