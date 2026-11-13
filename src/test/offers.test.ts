import { describe, expect, it } from "vitest";
import { offerIsVisible, offerSchema } from "@/lib/market/offers";

const base = { title: "Promotion", description: "", badge: "", image_url: "", link_url: "https://kisan.capsley.net", listing_id: null, is_active: true, starts_at: null, ends_at: null, sort_order: 0 };
describe("Offers Window", () => {
  it("supports dedicated promotions", () => { expect(offerSchema.safeParse(base).success).toBe(true); });
  it("supports selected marketplace listings without an external link", () => { expect(offerSchema.safeParse({ ...base, listing_id: "11111111-1111-4111-8111-111111111111", link_url: "" }).success).toBe(true); });
  it("does not show hidden offers", () => { expect(offerIsVisible({ ...base, is_active: false })).toBe(false); });
  it("does not show expired offers", () => { expect(offerIsVisible({ ...base, ends_at: "2026-11-13T00:00:00Z" }, undefined, Date.parse("2026-11-14T00:00:00Z"))).toBe(false); });
  it("does not promote sold listings", () => { expect(offerIsVisible({ ...base, listing_id: "selected" }, "sold")).toBe(false); });
  it("rejects unsafe links", () => { expect(offerSchema.safeParse({ ...base, link_url: "javascript:alert(1)" }).success).toBe(false); });
});