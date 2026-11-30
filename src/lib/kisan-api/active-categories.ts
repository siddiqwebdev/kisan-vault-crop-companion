import type { KisanMasterItem, KisanTopCategory } from "./types";

/** Search choices come from live post counts, not the entire service master. */
export function activeSearchCategories(
  categories: KisanMasterItem[],
  counts: KisanTopCategory[],
  mode: "Buy" | "Rent" | "Sell",
): KisanMasterItem[] {
  const activeIds = new Set(
    counts.filter((category) => {
      if (!Number.isFinite(category.Posts_Count) || category.Posts_Count <= 0) return false;
      const type = category.Post_Type.trim().toUpperCase();
      const buy = type === "B" || type === "BUY";
      const rent = type === "R" || type === "RENT";
      return mode === "Buy" ? buy : mode === "Rent" ? rent : buy || rent;
    }).map((category) => category.Service_UID),
  );
  return categories.filter((category) => activeIds.has(category.code));
}