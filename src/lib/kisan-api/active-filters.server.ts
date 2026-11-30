import { kisanRequest, getDefaultCustomerId, normalizeKisanImageUrl } from "./client.server";
import { apiLocationId, isActivePost, type ActiveSearchData, type ActivePostTarget, type SearchLocation } from "./active-filters";
import type { KisanMasterItem } from "./types";

let cached: { data: ActiveSearchData; expires: number } | null = null;
let pending: Promise<ActiveSearchData> | null = null;

async function loadActiveSearchData(): Promise<ActiveSearchData> {
  const customer = await getDefaultCustomerId();
  const masters = async (type: string): Promise<KisanMasterItem[]> => {
    const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetMasters", {
      query: { sMasterType: type, lCustomerId: customer, lParentMasterId: 0, lSubServiceId: 0 },
    });
    if (res.Status !== 200 && res.Status !== 404) throw new Error("Could not load search choices. Please retry.");
    return (Array.isArray(res.Data) ? res.Data : []).map((r) => ({
      code: Number(r["Mst_Code"]), name: String(r["Mst_Desc"] ?? "").trim(),
      parentCode: r["Parent_Code"] == null ? null : Number(r["Parent_Code"]),
      image: normalizeKisanImageUrl(r["Image_path"]), postType: null,
    }));
  };
  const posts = async (type: "B" | "R") => {
    const all: Record<string, unknown>[] = [];
    const seen = new Set<number>();
    let cursor = 0;
    // Walk every page: the API returns at most 50 rows per request.
    while (true) {
      const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetPostsList", {
        query: { lCustomerId: customer, sPostType: type, lCategoryId: 0, lSubCategoryId: 0,
          lCityId: 0, lLocationId: 0, dBudgetValue: 0, dDistanceInKms: 0, sCategoryName: "",
          sSubCategoryName: "", lMaximumRecordId: cursor, sRequiredDate: "" },
      });
      if (res.Status !== 200 && res.Status !== 404) throw new Error("Could not validate active posts. Please retry.");
      const rows = Array.isArray(res.Data) ? res.Data : [];
      if (!rows.length) break;
      const fresh = rows.filter((r) => Number(r["Post_UID"]) > 0 && !seen.has(Number(r["Post_UID"])));
      if (!fresh.length) throw new Error("Could not validate all active posts. Please retry.");
      for (const row of fresh) {
        seen.add(Number(row["Post_UID"]));
        if (isActivePost(row["Availability_Status"])) all.push({ ...row, Post_Type: type });
      }
      const next = Math.min(...fresh.map((r) => Number(r["Post_UID"])));
      if (rows.length < 50) break;
      if (cursor && next >= cursor) throw new Error("Could not validate all active posts. Please retry.");
      cursor = next;
    }
    return all;
  };
  const [categories, subcategories, countries, states, districts, towns, villages, buy, rent] = await Promise.all([
    masters("Service"), masters("Sub_Service"), masters("Country"), masters("State"),
    masters("District"), masters("City"), masters("Location"), posts("B"), posts("R"),
  ]);
  const townMap = new Map(towns.map((m) => [m.code, m]));
  const districtMap = new Map(districts.map((m) => [m.code, m]));
  const stateMap = new Map(states.map((m) => [m.code, m]));
  const targets: ActivePostTarget[] = [...buy, ...rent].map((r) => {
    const town = Number(r["City_Code"] ?? 0);
    const district = townMap.get(town)?.parentCode ?? 0;
    const state = districtMap.get(district)?.parentCode ?? 0;
    return { id: Number(r["Post_UID"]), type: r["Post_Type"] === "R" ? "R" : "B",
      category: Number(r["Service_UID"] ?? 0), subcategory: Number(r["Sub_Service_UID"] ?? 0),
      country: stateMap.get(state)?.parentCode ?? 0, state, district, town, village: Number(r["Location_Code"] ?? 0) };
  });
  const locations: SearchLocation[] = ([
    ["country", countries], ["state", states], ["district", districts], ["town", towns], ["village", villages],
  ] as const).flatMap(([level, rows]) => rows.map((r) => ({
    id: apiLocationId(r.code), name: r.name, level,
    parent_id: level === "country" ? null : apiLocationId(r.parentCode ?? 0),
  })));
  // Return only filter identifiers; no seller details or account data leave this endpoint.
  return { categories, subcategories, locations, posts: targets };
}

export async function getActiveSearchData(): Promise<ActiveSearchData> {
  if (cached && cached.expires > Date.now()) return cached.data;
  if (!pending) pending = loadActiveSearchData().then((data) => {
    cached = { data, expires: Date.now() + 60_000 };
    return data;
  }).finally(() => { pending = null; });
  return pending;
}