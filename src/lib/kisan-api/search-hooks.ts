import { queryOptions } from "@tanstack/react-query";
import { kisanGetActiveSearchData } from "./market.functions";

export const activeSearchQuery = queryOptions({
  queryKey: ["kisan-active-search"],
  queryFn: () => kisanGetActiveSearchData(),
  staleTime: 5 * 60_000,
  retry: 1,
});