import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/lib/kisan-api/client.server", () => ({
  kisanRequest: mocks.request,
  getDefaultCustomerId: async () => 1,
  normalizeKisanImageUrl: () => null,
}));

describe("Complete active-post filter index", () => {
  it("includes active choices from later pages, excludes inactive posts and returns no seller details", async () => {
    mocks.request.mockImplementation(async (path: string, options: { query: Record<string, string | number> }) => {
      if (path.endsWith("GetMasters")) return { Status: 200, Data: [] };
      if (options.query["sPostType"] === "R") return { Status: 404, Data: [] };
      const cursor = Number(options.query["lMaximumRecordId"]);
      return { Status: 200, Data: cursor === 0
        ? Array.from({ length: 50 }, (_, i) => ({ Post_UID: 100 - i, Service_UID: 10, Sub_Service_UID: 11, Availability_Status: "Available", Mobile_No: "private" }))
        : [{ Post_UID: 49, Service_UID: 20, Sub_Service_UID: 21, Availability_Status: "Available", Mobile_No: "private" },
          { Post_UID: 48, Service_UID: 30, Sub_Service_UID: 31, Availability_Status: "Sold" }] };
    });
    const { getActiveSearchData } = await import("@/lib/kisan-api/active-filters.server");
    const result = await getActiveSearchData();
    expect(result.posts).toHaveLength(51);
    expect(result.posts.some((p) => p.category === 20 && p.subcategory === 21)).toBe(true);
    expect(result.posts.some((p) => p.category === 30)).toBe(false);
    expect(result.posts.some((p) => "Mobile_No" in p)).toBe(false);
    expect(mocks.request.mock.calls.some((call) => call[1]?.query["lMaximumRecordId"] === 51)).toBe(true);
  });
});