import { describe, expect, it } from "vitest";
import { findCachedKisanPost } from "@/lib/kisan-api/post-cache";
import type { KisanPostCard } from "@/lib/kisan-api/types";

const clickedPost = { id: 14405, shortDesc: "Fresh okra available", subServiceName: "Okra" } as KisanPostCard;

describe("Cached live listing details", () => {
  it("keeps the clicked marketplace listing available for its detail page", () => {
    const entries = [
      [["kisan-posts", "B"], { pages: [{ items: [{ id: 14003 }, clickedPost] }] }],
    ] as const;

    expect(findCachedKisanPost(entries, 14405)).toBe(clickedPost);
    expect(findCachedKisanPost(entries, 14405)?.shortDesc).toBe("Fresh okra available");
  });

  it("also finds a saved listing and ignores unrelated data", () => {
    const entries = [
      [["kisan-posts", "R"], { pages: [{ items: [{ id: 186 }] }] }],
      [["kisan-wishlist", 63], [clickedPost]],
    ] as const;

    expect(findCachedKisanPost(entries, 14405)?.subServiceName).toBe("Okra");
    expect(findCachedKisanPost(entries, 999)).toBeUndefined();
  });
});
