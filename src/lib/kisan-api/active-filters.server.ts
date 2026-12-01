import { kisanRequest, getDefaultCustomerId, normalizeKisanImageUrl } from "./client.server";
import { apiLocationId, type ActiveModeFacets, type ActiveSearchData, type SearchLocation } from "./active-filters";
import type { KisanMasterItem } from "./types";

let cached: { data: ActiveSearchData; expires: number } | null = null;

function mapMasterRows(data: unknown): KisanMasterItem[] {
  return (Array.isArray(data) ? (data as Record<string, unknown>[]) : []).map((r) => ({
    code: Number(r["Mst_Code"]),
    name: String(r["Mst_Desc"] ?? "").trim(),
    parentCode: r["Parent_Code"] == null ? null : Number(r["Parent_Code"]),
    image: normalizeKisanImageUrl(r["Image_path"]),
    postType: typeof r["Post_Type"] === "string" ? r["Post_Type"] : null,
  })).filter((m) => m.code > 0 && m.name.length > 0);
}

function dedupeByCode(items: KisanMasterItem[]): KisanMasterItem[] {
  const map = new Map<number, KisanMasterItem>();
  for (const item of items) if (!map.has(item.code)) map.set(item.code, item);
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

async function loadActiveSearchData(): Promise<ActiveSearchData> {
  const customer = await getDefaultCustomerId();
  const masters = async (type: string): Promise<KisanMasterItem[]> => {
    const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetMasters", {
      query: { sMasterType: type, lCustomerId: customer, lParentMasterId: 0, lSubServiceId: 0 },
    });
    if (res.Status !== 200 && res.Status !== 404) throw new Error("Could not load search choices. Please retry.");
    return mapMasterRows(res.Data);
  };
  const activeMasters = async (type: string, postType: "B" | "R"): Promise<KisanMasterItem[]> => {
    const res = await kisanRequest<Record<string, unknown>[]>("api/Transactions/GetMastersByActivePosts", {
      query: { sMasterType: type, lCustomerId: customer, sPostType: postType, lParentMasterId: 0, lServiceId: 0, lSubServiceId: 0 },
    });
    if (res.Status !== 200 && res.Status !== 404) throw new Error("Could not load active search choices. Please retry.");
    return mapMasterRows(res.Data);
  };

  // Use the API's dedicated active-post masters endpoint (11 lightweight parallel calls)
  // instead of paginating thousands of posts and shipping 30k+ unused locations.
  const [
    catB, catR, subB, subR, townB, townR, villageB, villageR,
    countries, states, districts,
  ] = await Promise.all([
    activeMasters("Service", "B"), activeMasters("Service", "R"),
    activeMasters("Sub_Service", "B"), activeMasters("Sub_Service", "R"),
    activeMasters("City", "B"), activeMasters("City", "R"),
    activeMasters("Location", "B"), activeMasters("Location", "R"),
    masters("Country"), masters("State"), masters("District"),
  ]);

  const districtMap = new Map(districts.map((m) => [m.code, m]));
  const stateMap = new Map(states.map((m) => [m.code, m]));
  const buildModeFacets = (cats: KisanMasterItem[], subs: KisanMasterItem[], towns: KisanMasterItem[], villages: KisanMasterItem[]): ActiveModeFacets => {
    const districtIds = new Set<number>();
    const stateIds = new Set<number>();
    const countryIds = new Set<number>();
    for (const town of towns) {
      const dId = town.parentCode ?? 0;
      if (dId > 0 && districtMap.has(dId)) {
        districtIds.add(dId);
        const sId = districtMap.get(dId)?.parentCode ?? 0;
        if (sId > 0 && stateMap.has(sId)) {
          stateIds.add(sId);
          const cId = stateMap.get(sId)?.parentCode ?? 0;
          if (cId > 0) countryIds.add(cId);
        }
      }
    }
    return {
      category: cats.map((c) => c.code),
      subcategory: subs.map((s) => s.code),
      country: [...countryIds],
      state: [...stateIds],
      district: [...districtIds],
      town: towns.map((t) => t.code),
      village: villages.map((v) => v.code),
    };
  };

  const facets = {
    B: buildModeFacets(catB, subB, townB, villageB),
    R: buildModeFacets(catR, subR, townR, villageR),
  };
  const activeCountryIds = new Set([...facets.B.country, ...facets.R.country]);
  const activeStateIds = new Set([...facets.B.state, ...facets.R.state]);
  const activeDistrictIds = new Set([...facets.B.district, ...facets.R.district]);
  const allTowns = dedupeByCode([...townB, ...townR]);
  const allVillages = dedupeByCode([...villageB, ...villageR]);

  const locations: SearchLocation[] = ([
    ["country", countries.filter((c) => activeCountryIds.has(c.code))],
    ["state", states.filter((s) => activeStateIds.has(s.code))],
    ["district", districts.filter((d) => activeDistrictIds.has(d.code))],
    ["town", allTowns],
    ["village", allVillages],
  ] as const).flatMap(([level, rows]) => rows.map((r) => ({
    id: apiLocationId(r.code), name: r.name, level,
    parent_id: level === "country" ? null : apiLocationId(r.parentCode ?? 0),
  })));
  // Return only filter identifiers; no seller details or account data leave this endpoint.
  return {
    categories: dedupeByCode([...catB, ...catR]),
    subcategories: dedupeByCode([...subB, ...subR]),
    locations,
    posts: [],
    facets,
  };
}

export async function getActiveSearchData(): Promise<ActiveSearchData> {
  if (cached && cached.expires > Date.now()) return cached.data;
  // Never cache an in-flight Promise at module scope: Cloudflare Workers drops
  // promises shared across requests once the originating request ends.
  const data = await loadActiveSearchData();
  cached = { data, expires: Date.now() + 5 * 60_000 };
  return data;
}