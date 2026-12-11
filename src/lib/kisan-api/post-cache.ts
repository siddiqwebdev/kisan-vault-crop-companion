import type { KisanPostCard } from "./types";

type CacheEntry = readonly [unknown, unknown];

function isPost(value: unknown, recordId: number): value is KisanPostCard {
  return Boolean(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Number((value as Record<string, unknown>)["id"]) === recordId,
  );
}

/** Return the already-loaded card so opening it never depends on an empty detail response. */
export function findCachedKisanPost(entries: readonly CacheEntry[], recordId: number): KisanPostCard | undefined {
  for (const [, data] of entries) {
    const pages =
      data && typeof data === "object" && !Array.isArray(data) && Array.isArray((data as Record<string, unknown>)["pages"])
        ? ((data as Record<string, unknown>)["pages"] as unknown[])
        : [data];

    for (const page of pages) {
      const items = Array.isArray(page)
        ? page
        : page && typeof page === "object" && Array.isArray((page as Record<string, unknown>)["items"])
          ? ((page as Record<string, unknown>)["items"] as unknown[])
          : [];
      const match = items.find((item) => isPost(item, recordId));
      if (isPost(match, recordId)) return match;
    }
  }
  return undefined;
}
