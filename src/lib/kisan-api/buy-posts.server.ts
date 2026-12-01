import { kisanRequest } from "./client.server";

const BUY_FALLBACK_BASE_URL = "https://kisanvault.com/Kisan_Vault_API_0226";

export interface BuyPostFilters {
  customerId: number;
  categoryId: number;
  subCategoryId: number;
  cityId: number;
  locationId: number;
  budget: number;
  search: string;
  maxRecordId: number;
}

/**
 * The primary service currently returns no Buy rows, while its 2026 service
 * fails on broad requests containing malformed rows. Subcategory requests
 * isolate those bad rows and return the valid Buy posts around them.
 */
export async function getBuyPostsFallback(filters: BuyPostFilters): Promise<Record<string, unknown>[]> {
  const masters = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetMastersByActivePosts", {
    query: {
      sMasterType: "Sub_Service",
      lCustomerId: filters.customerId,
      sPostType: "B",
      lParentMasterId: 0,
      lServiceId: 0,
      lSubServiceId: 0,
    },
  });
  const subcategories = (Array.isArray(masters.Data) ? masters.Data : []).filter((sub) => {
    if (filters.categoryId && Number(sub["Parent_Code"]) !== filters.categoryId) return false;
    if (filters.subCategoryId && Number(sub["Mst_Code"]) !== filters.subCategoryId) return false;
    return true;
  });

  const pages = await Promise.all(subcategories.map(async (sub) => {
    try {
      const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetPostsList", {
        baseUrl: BUY_FALLBACK_BASE_URL,
        query: {
          lCustomerId: filters.customerId,
          sPostType: "B",
          lCategoryId: Number(sub["Parent_Code"] ?? 0),
          lSubCategoryId: Number(sub["Mst_Code"] ?? 0),
          lCityId: filters.cityId,
          lLocationId: filters.locationId,
          dBudgetValue: filters.budget,
          dDistanceInKms: 0,
          sCategoryName: "",
          sSubCategoryName: filters.search.trim(),
          lMaximumRecordId: filters.maxRecordId,
          sRequiredDate: "",
        },
      });
      return Array.isArray(res.Data) ? res.Data : [];
    } catch {
      // Some subcategories contain a malformed row that makes the API fail.
      return [];
    }
  }));

  const unique = new Map<number, Record<string, unknown>>();
  for (const row of pages.flat()) {
    const id = Number(row["Post_UID"] ?? 0);
    if (id > 0) unique.set(id, row);
  }
  return [...unique.values()].sort((a, b) => Number(b["Post_UID"]) - Number(a["Post_UID"]));
}
