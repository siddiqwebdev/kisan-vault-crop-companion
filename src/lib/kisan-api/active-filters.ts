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
export interface ActiveSearchData {
  categories: KisanMasterItem[];
  subcategories: KisanMasterItem[];
  locations: SearchLocation[];
  posts: ActivePostTarget[];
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
  return new Set(matchingTargets(data.posts, mode, relevant).map((p) => p[facet]).filter((id) => id > 0));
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