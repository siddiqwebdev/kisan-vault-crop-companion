import { describe, expect, it } from "vitest";
import { activeFacetIds, isActivePost, legacyLocationTarget, matchingTargets, resolveSearchLocation, type ActiveSearchData, type ActivePostTarget } from "@/lib/kisan-api/active-filters";

const post = (values: Partial<ActivePostTarget>): ActivePostTarget => ({
  id: 1, type: "B", category: 10, subcategory: 11, country: 33, state: 456, district: 2339, town: 2356, village: 2799, ...values,
});
const data: ActiveSearchData = {
  categories: [], subcategories: [], locations: [],
  posts: [post({}), post({ id: 2, subcategory: 12, village: 2797 }), post({ id: 3, type: "R", category: 20, subcategory: 21, state: 149, district: 200, town: 201, village: 202 })],
};

describe("Active-post search validation", () => {
  it("never includes a category with zero active posts", () => {
    expect([...activeFacetIds(data, "category", "Both", {})]).toEqual([10, 20]);
    expect(activeFacetIds(data, "category", "Both", {}).has(30)).toBe(false);
  });
  it("never includes a subcategory with zero active posts under the selected category", () => {
    expect([...activeFacetIds(data, "subcategory", "Both", { category: 10 })]).toEqual([11, 12]);
    expect(activeFacetIds(data, "subcategory", "Both", { category: 10 }).has(13)).toBe(false);
  });
  it("restricts every location level to active posts with the selected category and subcategory", () => {
    for (const [level, expected] of [["country", 33], ["state", 456], ["district", 2339], ["town", 2356], ["village", 2799]] as const) {
      expect([...activeFacetIds(data, level, "B", { category: 10, subcategory: 11 })]).toEqual([expected]);
    }
  });
  it("only includes Buy locations and subcategories in Buy mode", () => {
    expect([...activeFacetIds(data, "state", "B", {})]).toEqual([456]);
    expect([...activeFacetIds(data, "subcategory", "B", { category: 20 })]).toEqual([]);
  });
  it("only includes Rent locations and categories in Rent mode", () => {
    expect([...activeFacetIds(data, "state", "R", {})]).toEqual([149]);
    expect([...activeFacetIds(data, "category", "R", {})]).toEqual([20]);
  });
  it("preserves parent constraints but does not hide alternative choices behind a current child selection", () => {
    expect([...activeFacetIds(data, "village", "B", { town: 2356, village: 2799 })]).toEqual([2799, 2797]);
    expect([...activeFacetIds(data, "town", "B", { district: 999, town: 2356 })]).toEqual([]);
  });
  it("returns no choices when no active posts match rather than falling back to all masters", () => {
    expect([...activeFacetIds(data, "subcategory", "B", { category: 999 })]).toEqual([]);
    expect([...activeFacetIds({ ...data, posts: [] }, "country", "Both", {})]).toEqual([]);
  });
  it("excludes sold, unavailable, pending and unknown post statuses", () => {
    expect(isActivePost("Available")).toBe(true);
    expect(isActivePost(" active ")).toBe(true);
    for (const status of ["Sold", "Unavailable", "Pending", "", undefined]) expect(isActivePost(status)).toBe(false);
  });
  it("uses state and district targeting to filter results, not only town and village", () => {
    expect(matchingTargets(data.posts, "Both", { state: 149, district: 200 }).map((p) => p.id)).toEqual([3]);
  });
});

describe("Remembered location taxonomy compatibility", () => {
  const api: ActiveSearchData["locations"] = [
    { id: "api:33", name: "India", level: "country", parent_id: null },
    { id: "api:456", name: "Andhra Pradesh", level: "state", parent_id: "api:33" },
  ];
  const legacy = [
    { id: "country-uuid", name: "India", level: "country", parent_id: null },
    { id: "state-uuid", name: "Andhra Pradesh", level: "state", parent_id: "country-uuid" },
  ];
  it("maps legacy remembered locations by name and parent hierarchy", () => {
    expect(resolveSearchLocation({ country: "country-uuid", state: "state-uuid", district: "", town: "", village: "" }, legacy, api)).toEqual({ country: "api:33", state: "api:456", district: "", town: "", village: "" });
  });
  it("maps API locations back to Offers IDs without passing API IDs to UUID filters", () => {
    expect(legacyLocationTarget({ country: "api:33", state: "api:456", district: "", town: "", village: "" }, api, legacy).state).toBe("state-uuid");
  });
  it("never broadens an Offers search when a chosen API location is not in its taxonomy", () => {
    expect(legacyLocationTarget({ country: "api:33", state: "api:999", district: "", town: "", village: "" }, api, legacy).state).toBe("00000000-0000-0000-0000-000000000000");
  });
});