import { kisanRequest } from "./client.server";

const BUY_FALLBACK_BASE_URL = "https://kisanvault.com/Kisan_Vault_API_0226";
const MASTERS_TIMEOUT_MS = 120_000;
const REQUEST_TIMEOUT_MS = 120_000;
const CACHE_FRESH_MS = 60_000;
const CACHE_STALE_MS = 5 * 60_000;
const SUBCATEGORY_BATCH_SIZE = 4;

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

export interface BuyPostPageResult {
  rows: BuyPostRow[];
  hasMore: boolean;
  nextOffset: number;
}

type BuyPostRow = Record<string, unknown>;
type BuyPostCacheEntry = {
  rows: BuyPostRow[];
  subcategories: BuyPostRow[];
  nextSubIndex: number;
  successfulRequests: number;
  freshUntil: number;
  staleUntil: number;
};

// Cache only completed, plain values. Never cache an in-flight Promise at module
// scope: Worker requests must not share promises across invocation boundaries.
const buyPostCache = new Map<string, BuyPostCacheEntry>();

export function clearBuyPostsFallbackCache() {
  buyPostCache.clear();
}

async function fetchActiveBuySubcategories(filters: BuyPostFilters): Promise<BuyPostRow[]> {
  const loadMasters = () => kisanRequest<BuyPostRow[]>("api/Transactions/GetMastersByActivePosts", {
    baseUrl: BUY_FALLBACK_BASE_URL,
    timeoutMs: MASTERS_TIMEOUT_MS,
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
    // Retry once on the fallback service, then fall back to the primary
    // service's fast active-subcategory list if the fallback masters endpoint stalls.
    try {
      masters = await loadMasters();
    } catch {
      masters = await kisanRequest<BuyPostRow[]>("api/Transactions/GetMastersByActivePosts", {
        timeoutMs: MASTERS_TIMEOUT_MS,
        query: {
          sMasterType: "Sub_Service",
          lCustomerId: filters.customerId,
          sPostType: "B",
          lParentMasterId: 0,
          lServiceId: 0,
          lSubServiceId: 0,
        },
      });
    }
  }

  return (Array.isArray(masters.Data) ? masters.Data : []).filter((sub) => {
    if (filters.categoryId && Number(sub["Parent_Code"]) !== filters.categoryId) return false;
    if (filters.subCategoryId && Number(sub["Mst_Code"]) !== filters.subCategoryId) return false;
    return true;
  });
}

function mergeUniqueRows(existing: BuyPostRow[], incoming: BuyPostRow[]): BuyPostRow[] {
  const unique = new Map<number, BuyPostRow>();
  for (const row of existing) {
    const id = Number(row["Post_UID"] ?? 0);
    if (id > 0) unique.set(id, row);
  }
  for (const row of incoming) {
    const id = Number(row["Post_UID"] ?? 0);
    if (id > 0) unique.set(id, row);
  }
  return [...unique.values()].sort((a, b) => Number(b["Post_UID"]) - Number(a["Post_UID"]));
}

/**
 * Fetches Buy posts progressively in small subcategory batches so the first page
 * renders fast instead of waiting for every active subcategory up front.
 */
async function advanceBuyEntry(
  entry: BuyPostCacheEntry,
  filters: BuyPostFilters,
  targetCount: number,
): Promise<BuyPostCacheEntry> {
  let rows = entry.rows;
  let nextSubIndex = entry.nextSubIndex;
  let successfulRequests = entry.successfulRequests;

  while (nextSubIndex < entry.subcategories.length && rows.length < targetCount) {
    const batch = entry.subcategories.slice(nextSubIndex, nextSubIndex + SUBCATEGORY_BATCH_SIZE);
    nextSubIndex += batch.length;

    const pages = await Promise.all(batch.map(async (sub) => {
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

    rows = mergeUniqueRows(rows, pages.flat());
  }

  if (entry.subcategories.length > 0 && nextSubIndex >= entry.subcategories.length && successfulRequests === 0) {
    throw new Error("Buy listings could not be loaded right now. Please retry.");
  }

  const now = Date.now();
  return {
    rows,
    subcategories: entry.subcategories,
    nextSubIndex,
    successfulRequests,
    freshUntil: now + CACHE_FRESH_MS,
    staleUntil: now + CACHE_STALE_MS,
  };
}

function saveCacheEntry(key: string, entry: BuyPostCacheEntry) {
  if (buyPostCache.size >= 50 && !buyPostCache.has(key)) {
    const oldest = buyPostCache.keys().next().value;
    if (oldest) buyPostCache.delete(oldest);
  }
  buyPostCache.set(key, entry);
}

export async function getBuyPostsPage(
  filters: BuyPostFilters,
  options: { offset?: number; pageSize?: number } = {},
): Promise<BuyPostPageResult> {
  const offset = Math.max(0, options.offset ?? 0);
  const pageSize = Math.max(1, options.pageSize ?? 12);
  const key = JSON.stringify(filters);
  const cached = buyPostCache.get(key);
  const now = Date.now();
  const needed = offset + pageSize;

  if (cached && cached.freshUntil > now && (cached.rows.length >= needed || cached.nextSubIndex >= cached.subcategories.length)) {
    const slice = cached.rows.slice(offset, needed);
    const hasMore = cached.rows.length > needed || cached.nextSubIndex < cached.subcategories.length;
    return { rows: slice, hasMore, nextOffset: offset + slice.length };
  }

  try {
    let entry: BuyPostCacheEntry;
    if (cached && cached.freshUntil > now) {
      entry = cached;
    } else {
      const subcategories = await fetchActiveBuySubcategories(filters);
      entry = {
        rows: [],
        subcategories,
        nextSubIndex: 0,
        successfulRequests: 0,
        freshUntil: now + CACHE_FRESH_MS,
        staleUntil: now + CACHE_STALE_MS,
      };
    }

    const updated = await advanceBuyEntry(entry, filters, needed);
    saveCacheEntry(key, updated);
    const slice = updated.rows.slice(offset, needed);
    const hasMore = updated.rows.length > needed || updated.nextSubIndex < updated.subcategories.length;
    return { rows: slice, hasMore, nextOffset: offset + slice.length };
  } catch (error) {
    if (cached && cached.staleUntil > now && cached.rows.length > offset) {
      const slice = cached.rows.slice(offset, needed);
      const hasMore = cached.rows.length > needed;
      return { rows: slice, hasMore, nextOffset: offset + slice.length };
    }
    throw error;
  }
}

export async function getBuyPostsFallback(filters: BuyPostFilters): Promise<BuyPostRow[]> {
  const key = JSON.stringify(filters);
  const cached = buyPostCache.get(key);
  const now = Date.now();
  if (cached && cached.freshUntil > now && cached.nextSubIndex >= cached.subcategories.length) {
    return cached.rows;
  }

  try {
    const subcategories = cached && cached.freshUntil > now
      ? cached.subcategories
      : await fetchActiveBuySubcategories(filters);
    const startEntry: BuyPostCacheEntry = cached && cached.freshUntil > now
      ? cached
      : {
          rows: [],
          subcategories,
          nextSubIndex: 0,
          successfulRequests: 0,
          freshUntil: now + CACHE_FRESH_MS,
          staleUntil: now + CACHE_STALE_MS,
        };
    const updated = await advanceBuyEntry(startEntry, filters, Number.POSITIVE_INFINITY);
    saveCacheEntry(key, updated);
    return updated.rows;
  } catch (error) {
    if (cached && cached.staleUntil > now) return cached.rows;
    throw error;
  }
}
