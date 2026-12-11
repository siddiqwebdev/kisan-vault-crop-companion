import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/lib/kisan-api/client.server", () => ({ kisanRequest: mocks.request }));

import { getPostDetailRecord } from "@/lib/kisan-api/post-detail.server";

describe("Live listing detail fallback", () => {
  beforeEach(() => mocks.request.mockReset());

  it("uses the detail API when it returns a post", async () => {
    mocks.request.mockResolvedValue({ Status: 200, Data: { Post_UID: 186, Similar_Posts: [{ Post_UID: 185 }] } });
    const result = await getPostDetailRecord(186, 63);
    expect(result?.post["Post_UID"]).toBe(186);
    expect(result?.similar).toHaveLength(1);
    expect(mocks.request).toHaveBeenCalledTimes(1);
  });

  it("uses the secondary detail API when the primary API returns empty data", async () => {
    mocks.request
      .mockResolvedValueOnce({ Status: 200, Message: "Data Found", Data: null })
      .mockResolvedValueOnce({ Status: 200, Data: { Post_UID: 14253, Short_Desc: "Buffalo for sale", Similar_Posts: [] } });

    const result = await getPostDetailRecord(14253, 63);

    expect(result?.post["Post_UID"]).toBe(14253);
    expect(result?.post["Short_Desc"]).toBe("Buffalo for sale");
    expect(mocks.request).toHaveBeenCalledTimes(2);
    const [path, options] = mocks.request.mock.calls[1] as [string, { baseUrl: string; query: Record<string, number> }];
    expect(path).toBe("api/Transactions/GetIndividualPost");
    expect(options.baseUrl).toBe("https://kisanvault.com/Kisan_Vault_API_0226");
    expect(options.query["lRecordId"]).toBe(14253);
  });

  it("recovers a listing from the secondary feed when both detail responses are empty", async () => {
    mocks.request
      .mockResolvedValueOnce({ Status: 200, Data: null })
      .mockResolvedValueOnce({ Status: 200, Data: null })
      .mockResolvedValueOnce({ Status: 200, Data: [] })
      .mockResolvedValueOnce({ Status: 200, Data: [] })
      .mockResolvedValueOnce({ Status: 200, Data: [] })
      .mockResolvedValueOnce({ Status: 200, Data: [{ Post_UID: 14405, Short_Desc: "Fresh okra available" }] });

    const result = await getPostDetailRecord(14405, 63);

    expect(result?.post["Short_Desc"]).toBe("Fresh okra available");
    expect(mocks.request).toHaveBeenCalledTimes(6);
    const [path, options] = mocks.request.mock.calls[5] as [string, { baseUrl: string; query: Record<string, string | number> }];
    expect(path).toBe("api/Transactions/GetPostsList");
    expect(options.baseUrl).toBe("https://kisanvault.com/Kisan_Vault_API_0226");
    expect(options.query["sPostType"]).toBe("B");
    expect(options.query["lMaximumRecordId"]).toBe(14406);
  });

  it("recovers post 186 from the listing feed when both detail APIs report a null-field error", async () => {
    mocks.request
      .mockRejectedValueOnce(new Error("Kisan API detail failed (417): DBNull"))
      .mockRejectedValueOnce(new Error("Kisan API fallback detail failed (417): DBNull"))
      .mockResolvedValueOnce({ Status: 200, Data: [{ Post_UID: 186, Short_Desc: "Carpentry work", Image_Details: [{ Image_URL: "photo.jpg" }] }] });
    const result = await getPostDetailRecord(186, 63);
    expect(result?.post["Short_Desc"]).toBe("Carpentry work");
    expect(result?.similar).toEqual([]);
    expect(mocks.request).toHaveBeenCalledTimes(3);
    const [path, options] = mocks.request.mock.calls[2] as [string, { query: Record<string, string | number> }];
    expect(path).toBe("api/Transactions/GetPostsList");
    expect(options.query["sPostType"]).toBe("R");
    expect(options.query["lMaximumRecordId"]).toBe(187);
  });
});
