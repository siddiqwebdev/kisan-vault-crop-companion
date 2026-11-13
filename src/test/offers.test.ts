import { describe, expect, it } from "vitest";
import { offerIsVisible, offerSchema, emptyOfferTarget, emptyOfferFilters, offerMatchesFilters } from "@/lib/market/offers";

const base = { title: "Promotion", description: "", badge: "", image_url: "", link_url: "https://kisan.capsley.net", listing_id: null, is_active: true, starts_at: null, ends_at: null, sort_order: 0 };
describe("Offers Window", () => {
  it("supports dedicated promotions", () => { expect(offerSchema.safeParse(base).success).toBe(true); });
  it("supports selected marketplace listings without an external link", () => { expect(offerSchema.safeParse({ ...base, listing_id: "11111111-1111-4111-8111-111111111111", link_url: "" }).success).toBe(true); });
  it("does not show hidden offers", () => { expect(offerIsVisible({ ...base, is_active: false })).toBe(false); });
  it("does not show expired offers", () => { expect(offerIsVisible({ ...base, ends_at: "2026-11-13T00:00:00Z" }, undefined, Date.parse("2026-11-14T00:00:00Z"))).toBe(false); });
  it("does not promote sold listings", () => { expect(offerIsVisible({ ...base, listing_id: "selected" }, "sold")).toBe(false); });
  it("rejects unsafe links", () => { expect(offerSchema.safeParse({ ...base, link_url: "javascript:alert(1)" }).success).toBe(false); });
  const targeted = { ...emptyOfferTarget, listing_id: null, category_id: "equipment", subcategory_id: "tractors", country_id: "india", state_id: "telangana", district_id: "warangal", town_id: "hanamkonda", village_id: "village-a" };
  it("filters Categories", () => { expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, category_id: "equipment" })).toBe(true); expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, category_id: "land" })).toBe(false); });
  it("filters sub categories", () => { expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, subcategory_id: "tractors" })).toBe(true); expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, subcategory_id: "harvesters" })).toBe(false); });
  it("filters Offer Type", () => { expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, offer_type: "promotions" })).toBe(true); expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, offer_type: "listings" })).toBe(false); expect(offerMatchesFilters({ ...targeted, listing_id: "listing-a" }, { ...emptyOfferFilters, offer_type: "listings" })).toBe(true); });
  it("filters Country", () => { expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, country_id: "india" })).toBe(true); expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, country_id: "other" })).toBe(false); });
  it("filters State", () => { expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, state_id: "telangana" })).toBe(true); expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, state_id: "other" })).toBe(false); });
  it("filters District", () => { expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, district_id: "warangal" })).toBe(true); expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, district_id: "other" })).toBe(false); });
  it("filters City/Town", () => { expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, town_id: "hanamkonda" })).toBe(true); expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, town_id: "other" })).toBe(false); });
  it("filters Village", () => { expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, village_id: "village-a" })).toBe(true); expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, village_id: "other" })).toBe(false); });
  it("combines filters instead of matching any one field", () => { expect(offerMatchesFilters(targeted, { ...emptyOfferFilters, category_id: "equipment", state_id: "other" })).toBe(false); });
  it("rejects location children without parents", () => { expect(offerSchema.safeParse({ ...base, village_id: "11111111-1111-4111-8111-111111111111" }).success).toBe(false); });
  it("rejects a subcategory without its category", () => { expect(offerSchema.safeParse({ ...base, subcategory_id: "11111111-1111-4111-8111-111111111111" }).success).toBe(false); });
});