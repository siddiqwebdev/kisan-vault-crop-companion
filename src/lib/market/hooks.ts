import { queryOptions, useQuery } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { getMe, getFavoriteIds } from "./user.functions";
import { getTaxonomy } from "./public.functions";
import type { LocationNode } from "./shared";

export const taxonomyQuery = queryOptions({
  queryKey: ["taxonomy"],
  queryFn: () => getTaxonomy(),
  staleTime: 10 * 60 * 1000,
});

export function useMe(user: User | null | undefined) {
  return useQuery({ queryKey: ["me", user?.id], queryFn: () => getMe(), enabled: !!user, staleTime: 60_000 });
}

export function useFavoriteIds(user: User | null | undefined) {
  return useQuery({ queryKey: ["favorite-ids", user?.id], queryFn: () => getFavoriteIds(), enabled: !!user });
}

export function childrenOf(locations: LocationNode[], parentId: string | null | undefined, level: LocationNode["level"]) {
  if (level !== "country" && !parentId) return [];
  return locations.filter((l) => l.level === level && (level === "country" ? true : l.parent_id === parentId));
}
