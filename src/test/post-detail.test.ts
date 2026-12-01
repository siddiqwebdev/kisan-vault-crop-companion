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

  it("recovers post 186 from the listing feed when the detail API reports a null-field error", async () => {
    mocks.request
      .mockRejectedValueOnce(new Error("Kisan API detail failed (417): DBNull"))
      .mockResolvedValueOnce({ Status: 200, Data: [{ Post_UID: 186, Short_Desc: "Carpentry work", Image_Details: [{ Image_URL: "photo.jpg" }] }] });
    const result = await getPostDetailRecord(186, 63);
    expect(result?.post["Short_Desc"]).toBe("Carpentry work");
    expect(result?.similar).toEqual([]);
    expect(mocks.request).toHaveBeenCalledTimes(2);
    const [path, options] = mocks.request.mock.calls[1] as [string, { query: Record<string, string | number> }];
    expect(path).toBe("api/Transactions/GetPostsList");
    expect(options.query["sPostType"]).toBe("R");
    expect(options.query["lMaximumRecordId"]).toBe(187);
  });
});
