import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/lib/kisan-api/client.server", () => ({
  kisanRequest: mocks.request,
  getDefaultCustomerId: async () => 1,
  normalizeKisanImageUrl: () => null,
}));

describe("Active-post search masters loader", () => {
  it("loads Buy and Rent active masters without paginating GetPostsList, derives active ancestors, and omits inactive locations", async () => {
    mocks.request.mockImplementation(async (path: string, options: { query: Record<string, string | number> }) => {
      const type = options.query["sMasterType"];
      const mode = options.query["sPostType"];
      if (path.endsWith("GetMasters")) {
        if (type === "Country") return { Status: 200, Data: [{ Mst_Code: 33, Mst_Desc: "India", Parent_Code: null }] };
        if (type === "State") return { Status: 200, Data: [{ Mst_Code: 456, Mst_Desc: "Andhra Pradesh", Parent_Code: 33 }, { Mst_Code: 149, Mst_Desc: "Telangana", Parent_Code: 33 }] };
        if (type === "District") return { Status: 200, Data: [{ Mst_Code: 2339, Mst_Desc: "Eluru", Parent_Code: 456 }, { Mst_Code: 9999, Mst_Desc: "Inactive District", Parent_Code: 149 }] };
        return { Status: 200, Data: [] };
      }
      if (path.endsWith("GetMastersByActivePosts")) {
        if (type === "Service" && mode === "B") return { Status: 200, Data: [{ Mst_Code: 4102, Mst_Desc: "Business", Parent_Code: null }] };
        if (type === "Service" && mode === "R") return { Status: 200, Data: [{ Mst_Code: 323, Mst_Desc: "Machine & Tools", Parent_Code: null }] };
        if (type === "Sub_Service" && mode === "B") return { Status: 200, Data: [{ Mst_Code: 4116, Mst_Desc: "Grocery", Parent_Code: 4102 }] };
        if (type === "Sub_Service" && mode === "R") return { Status: 200, Data: [{ Mst_Code: 327, Mst_Desc: "Harvesters", Parent_Code: 323 }] };
        if (type === "City" && mode === "R") return { Status: 200, Data: [{ Mst_Code: 2356, Mst_Desc: "Lingapalem", Parent_Code: 2339 }] };
        if (type === "Location" && mode === "R") return { Status: 200, Data: [{ Mst_Code: 2804, Mst_Desc: "Annapanenivarigudem", Parent_Code: 2356 }] };
        return { Status: 200, Data: [] };
      }
      throw new Error(`Unexpected endpoint: ${path}`);
    });
    const { getActiveSearchData } = await import("@/lib/kisan-api/active-filters.server");
    const { activeFacetIds } = await import("@/lib/kisan-api/active-filters");
    const result = await getActiveSearchData();
    expect([...activeFacetIds(result, "category", "B", {})]).toEqual([4102]);
    expect([...activeFacetIds(result, "category", "R", {})]).toEqual([323]);
    expect([...activeFacetIds(result, "subcategory", "B", { category: 4102 })]).toEqual([4116]);
    expect([...activeFacetIds(result, "subcategory", "B", { category: 323 })]).toEqual([]);
    expect([...activeFacetIds(result, "state", "R", {})]).toEqual([456]);
    expect([...activeFacetIds(result, "district", "R", { state: 456 })]).toEqual([2339]);
    expect(result.locations.some((l) => l.name === "Inactive District")).toBe(false);
    expect(mocks.request.mock.calls.length).toBeLessThanOrEqual(11);
  });
});