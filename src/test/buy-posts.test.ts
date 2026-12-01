import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/lib/kisan-api/client.server", () => ({ kisanRequest: mocks.request }));

import { clearBuyPostsFallbackCache, getBuyPostsFallback } from "@/lib/kisan-api/buy-posts.server";

const filters = { customerId: 63, categoryId: 0, subCategoryId: 0, cityId: 0, locationId: 0, budget: 0, search: "", maxRecordId: 0 };

describe("Buy listing fallback", () => {
  beforeEach(() => {
    mocks.request.mockReset();
    clearBuyPostsFallbackCache();
  });

  it("combines valid Buy posts from active subcategories and isolates malformed categories", async () => {
    mocks.request
      .mockResolvedValueOnce({ Data: [{ Mst_Code: 224, Parent_Code: 223 }, { Mst_Code: 237, Parent_Code: 235 }, { Mst_Code: 4235, Parent_Code: 4102 }] })
      .mockResolvedValueOnce({ Data: [{ Post_UID: 14253, Post_Type: "B" }] })
      .mockResolvedValueOnce({ Data: [{ Post_UID: 13965, Post_Type: "B" }] })
      .mockRejectedValueOnce(new Error("DBNull"));
    const rows = await getBuyPostsFallback(filters);
    expect(rows.map((row) => row["Post_UID"])).toEqual([14253, 13965]);
    expect(mocks.request).toHaveBeenCalledTimes(4);
    expect(mocks.request.mock.calls[0]?.[1].baseUrl).toBe("https://kisanvault.com/Kisan_Vault_API_0226");
    expect(mocks.request.mock.calls[1]?.[1].baseUrl).toBe("https://kisanvault.com/Kisan_Vault_API_0226");
    expect(mocks.request.mock.calls[1]?.[1].timeoutMs).toBe(5000);
  });

  it("requests only the selected category and subcategory", async () => {
    mocks.request
      .mockResolvedValueOnce({ Data: [{ Mst_Code: 224, Parent_Code: 223 }, { Mst_Code: 237, Parent_Code: 235 }] })
      .mockResolvedValueOnce({ Data: [] });
    await getBuyPostsFallback({ ...filters, categoryId: 223, subCategoryId: 224 });
    expect(mocks.request).toHaveBeenCalledTimes(2);
    const options = mocks.request.mock.calls[1]?.[1];
    expect(options.query["lCategoryId"]).toBe(223);
    expect(options.query["lSubCategoryId"]).toBe(224);
  });

  it("retries a transient master-request failure and reuses fresh successful results", async () => {
    mocks.request
      .mockRejectedValueOnce(new Error("Temporary timeout"))
      .mockResolvedValueOnce({ Data: [{ Mst_Code: 224, Parent_Code: 223 }] })
      .mockResolvedValueOnce({ Data: [{ Post_UID: 14253, Post_Type: "B" }] });
    const first = await getBuyPostsFallback({ ...filters, categoryId: 223 });
    expect(first.map((row) => row["Post_UID"])).toEqual([14253]);
    expect(mocks.request).toHaveBeenCalledTimes(3);

    const second = await getBuyPostsFallback({ ...filters, categoryId: 223 });
    expect(second).toEqual(first);
    expect(mocks.request).toHaveBeenCalledTimes(3);
  });

  it("shows a retryable error instead of a false empty result when every request fails", async () => {
    mocks.request
      .mockResolvedValueOnce({ Data: [{ Mst_Code: 224, Parent_Code: 223 }] })
      .mockRejectedValueOnce(new Error("Upstream timeout"));
    await expect(getBuyPostsFallback({ ...filters, categoryId: 223, subCategoryId: 224 }))
      .rejects.toThrow("Buy listings could not be loaded right now. Please retry.");
  });
});
