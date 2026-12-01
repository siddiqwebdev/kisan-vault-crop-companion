import { kisanRequest } from "./client.server";

const BUY_FALLBACK_BASE_URL = "https://kisanvault.com/Kisan_Vault_API_0226";
const REQUEST_TIMEOUT_MS = 5_000;
const CACHE_FRESH_MS = 60_000;
const CACHE_STALE_MS = 5 * 60_000;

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

type BuyPostRow = Record<string, unknown>;
type BuyPostCacheEntry = {
  rows: BuyPostRow[];
  freshUntil: number;
  staleUntil: number;
};

// Cache only completed, plain values. Never cache an in-flight Promise at module
// scope: Worker requests must not share promises across invocation boundaries.
const buyPostCache = new Map<string, BuyPostCacheEntry>();

export function clearBuyPostsFallbackCache() {
  buyPostCache.clear();
}

/**
 * The primary service currently returns no Buy rows, while its 2026 service
 * fails on broad requests containing malformed rows. Subcategory requests
 * isolate those bad rows and return the valid Buy posts around them.
 */
async function loadBuyPostsFallback(filters: BuyPostFilters): Promise<BuyPostRow[]> {
  // Use the same service for masters and posts. Besides keeping the data in sync,
  // this primes one cached token before the parallel requests instead of asking
  // every subcategory request to negotiate its own token.
  const loadMasters = () => kisanRequest<BuyPostRow[]>("api/Transactions/GetMastersByActivePosts", {
    baseUrl: BUY_FALLBACK_BASE_URL,
    timeoutMs: REQUEST_TIMEOUT_MS,
    query: {
      sMasterType: "Sub_Service",
      lCustomerId: filters.customerId,
      sPostType: "B",
      lParentMasterId: 0,
      lServiceId: 0,
      lSubServiceId: 0,
    },
  });

  let masters;
  try {
    masters = await loadMasters();
  } catch {
    // The upstream occasionally misses a response. One bounded retry recovers a
    // transient failure without restoring the old minute-long loading state.
    masters = await loadMasters();
  }

  const subcategories = (Array.isArray(masters.Data) ? masters.Data : []).filter((sub) => {
    if (filters.categoryId && Number(sub["Parent_Code"]) !== filters.categoryId) return false;
    if (filters.subCategoryId && Number(sub["Mst_Code"]) !== filters.subCategoryId) return false;
    return true;
  });

  let successfulRequests = 0;
  const pages = await Promise.all(subcategories.map(async (sub) => {
    try {
      const res = await kisanRequest<BuyPostRow[]>("api/Transactions/GetPostsList", {
        baseUrl: BUY_FALLBACK_BASE_URL,
        timeoutMs: REQUEST_TIMEOUT_MS,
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
      successfulRequests += 1;
      return Array.isArray(res.Data) ? res.Data : [];
    } catch {
      // Some subcategories contain a malformed row that makes the API fail.
      return [];
    }
  }));

  const unique = new Map<number, BuyPostRow>();
  for (const row of pages.flat()) {
    const id = Number(row["Post_UID"] ?? 0);
    if (id > 0) unique.set(id, row);
  }
  if (subcategories.length > 0 && successfulRequests === 0) {
    throw new Error("Buy listings could not be loaded right now. Please retry.");
  }
  return [...unique.values()].sort((a, b) => Number(b["Post_UID"]) - Number(a["Post_UID"]));
}

export async function getBuyPostsFallback(filters: BuyPostFilters): Promise<BuyPostRow[]> {
  const key = JSON.stringify(filters);
  const cached = buyPostCache.get(key);
  const now = Date.now();
  if (cached && cached.freshUntil > now) return cached.rows;

  try {
    const rows = await loadBuyPostsFallback(filters);
    if (buyPostCache.size >= 50) {
      const oldest = buyPostCache.keys().next().value;
      if (oldest) buyPostCache.delete(oldest);
    }
    buyPostCache.set(key, {
      rows,
      freshUntil: now + CACHE_FRESH_MS,
      staleUntil: now + CACHE_STALE_MS,
    });
    return rows;
  } catch (error) {
    if (cached && cached.staleUntil > now) return cached.rows;
    throw error;
  }
}
