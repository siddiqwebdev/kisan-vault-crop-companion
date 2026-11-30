import { describe, expect, it } from "vitest";
import { activeSearchCategories } from "@/lib/kisan-api/active-categories";
import type { KisanMasterItem, KisanTopCategory } from "@/lib/kisan-api/types";

const categories: KisanMasterItem[] = [1, 2, 3, 4, 5].map((code) => ({
  code, name: `Category ${code}`, parentCode: null, image: null, postType: null,
}));
const count = (id: number, type: string, total: number): KisanTopCategory => ({
  Service_UID: id, Service_Desc: "", Image_path: "", Post_Type: type, Posts_Count: total,
});
const counts = [count(1, "B", 3), count(2, "R", 2), count(3, "B", 0), count(4, "B", -1)];

describe("Active categories in homepage search", () => {
  it("only includes categories with positive active post counts", () => {
    expect(activeSearchCategories(categories, counts, "Sell").map((c) => c.code)).toEqual([1, 2]);
  });
  it("only includes active Buy categories on Buy", () => {
    expect(activeSearchCategories(categories, counts, "Buy").map((c) => c.code)).toEqual([1]);
  });
  it("only includes active Rent categories on Rent", () => {
    expect(activeSearchCategories(categories, counts, "Rent").map((c) => c.code)).toEqual([2]);
  });
  it("does not fall back to inactive masters when no counts are available", () => {
    expect(activeSearchCategories(categories, [], "Buy")).toEqual([]);
  });
  it("handles repeated counts and full post type names without duplicate choices", () => {
    expect(activeSearchCategories(categories, [count(1, "Buy", 1), count(1, " B ", 2), count(2, "Rent", 1)], "Buy").map((c) => c.code)).toEqual([1]);
  });
});