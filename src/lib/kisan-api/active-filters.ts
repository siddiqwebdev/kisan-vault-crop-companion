import type { KisanMasterItem } from "./types";

export type SearchMode = "B" | "R" | "Both";
export type LocationLevel = "country" | "state" | "district" | "town" | "village";
export interface ActivePostTarget {
  id: number;
  type: "B" | "R";
  category: number;
  subcategory: number;
  country: number;
  state: number;
  district: number;
  town: number;
  village: number;
}
export interface SearchLocation {
  id: string;
  name: string;
  level: LocationLevel;
  parent_id: string | null;
}
export type ActiveModeFacets = Record<keyof SearchTarget, number[]>;
export interface ActiveSearchData {
  categories: KisanMasterItem[];
  subcategories: KisanMasterItem[];
  locations: SearchLocation[];
  posts: ActivePostTarget[];
  facets?: Record<"B" | "R", ActiveModeFacets>;
}
export type SearchTarget = Partial<Omit<ActivePostTarget, "id" | "type">>;
export const apiLocationId = (id: number) => id > 0 ? `api:${id}` : "";
export const numericLocationId = (id: string) => id.startsWith("api:") ? Number(id.slice(4)) || 0 : 0;

export function isActivePost(status: unknown): boolean {
  // GetPostsList returns Available posts. Unknown explicit statuses fail closed.
  return typeof status === "string" && ["available", "active"].includes(status.trim().toLowerCase());
}

export function matchingTargets(posts: ActivePostTarget[], mode: SearchMode, target: SearchTarget): ActivePostTarget[] {
  return posts.filter((post) => (mode === "Both" || post.type === mode)
    && Object.entries(target).every(([key, id]) => !id || post[key as keyof SearchTarget] === id));
}

/** Ignore the facet's current selection and its descendants, never its ancestors. */
export function activeFacetIds(data: ActiveSearchData, facet: keyof SearchTarget, mode: SearchMode, target: SearchTarget): Set<number> {
  const relevant = { ...target };
  delete relevant[facet];
  if (facet === "category") delete relevant.subcategory;
  const levels: LocationLevel[] = ["country", "state", "district", "town", "village"];
  const index = levels.indexOf(facet as LocationLevel);
  if (index >= 0) for (const level of levels.slice(index + 1)) delete relevant[level];
  if (data.posts.length > 0) {
    return new Set(matchingTargets(data.posts, mode, relevant).map((p) => p[facet]).filter((id) => id > 0));
  }
  if (!data.facets) return new Set<number>();
  const raw = mode === "Both" ? [...data.facets.B[facet], ...data.facets.R[facet]] : data.facets[mode][facet];
  const result = new Set<number>();
  if (facet === "subcategory" && relevant.category) {
    const validSubs = new Set(data.subcategories.filter((s) => s.parentCode === relevant.category).map((s) => s.code));
    for (const id of raw) if (id > 0 && validSubs.has(id)) result.add(id);
    return result;
  }
  if (index > 0) {
    const locById = new Map(data.locations.map((l) => [l.id, l]));
    for (const id of raw) {
      if (id <= 0) continue;
      let cur = locById.get(apiLocationId(id));
      let ok = Boolean(cur);
      while (cur && ok) {
        const req = relevant[cur.level];
        if (req && numericLocationId(cur.id) !== req) ok = false;
        cur = cur.parent_id ? locById.get(cur.parent_id) : undefined;
      }
      if (ok) result.add(id);
    }
    return result;
  }
  for (const id of raw) if (id > 0) result.add(id);
  return result;
}

export function locationTarget(value: Record<LocationLevel, string>): SearchTarget {
  return Object.fromEntries(Object.entries(value).map(([key, id]) => [key, numericLocationId(id)]));
}

/** Bridge legacy saved UUID locations to API locations by their full parent hierarchy. */
export function resolveSearchLocation(value: Record<LocationLevel, string>, legacy: { id: string; name: string }[], locations: SearchLocation[]): Record<LocationLevel, string> {
  const result = { country: "", state: "", district: "", town: "", village: "" };
  let parent: string | null = null;
  for (const level of ["country", "state", "district", "town", "village"] as const) {
    const id = value[level];
    if (!id) break;
    const name = legacy.find((l) => l.id === id)?.name.trim().toLowerCase();
    const found = locations.find((l) => l.level === level && l.parent_id === parent
      && (l.id === id || (name && l.name.trim().toLowerCase() === name)));
    if (!found) break;
    result[level] = found.id;
    parent = found.id;
  }
  return result;
}

/** Do not broaden Offers searches when an API location has no matching legacy row. */
export function legacyLocationTarget(value: Record<LocationLevel, string>, api: SearchLocation[], legacy: { id: string; name: string; level: string; parent_id: string | null }[]): Record<LocationLevel, string> {
  const result = { ...value };
  let parent: string | null = null;
  for (const level of ["country", "state", "district", "town", "village"] as const) {
    const id = value[level];
    if (!id) break;
    if (!id.startsWith("api:")) { parent = id; continue; }
    const name = api.find((l) => l.id === id)?.name.trim().toLowerCase();
    const found = legacy.find((l) => l.level === level && l.parent_id === parent && name && l.name.trim().toLowerCase() === name);
    result[level] = found?.id ?? "00000000-0000-0000-0000-000000000000";
    parent = result[level];
  }
  return result;
}