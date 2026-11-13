import { describe, expect, it } from "vitest";
import { photoPathsSchema, photoQualityError } from "@/lib/market/photos";

describe("Listing photos", () => {
  it("allows multiple different images for a post", () => { expect(photoPathsSchema.parse(["owner/front.jpg", "owner/rear.jpg"])).toHaveLength(2); });
  it("rejects repeated photo paths", () => { expect(photoPathsSchema.safeParse(["owner/front.jpg", "owner/front.jpg"]).success).toBe(false); });
  it("rejects low-resolution images", () => { expect(photoQualityError({ type: "image/jpeg", size: 1024, width: 799, height: 1200 })).not.toBeNull(); expect(photoQualityError({ type: "image/jpeg", size: 1024, width: 1536, height: 1024 })).toBeNull(); });
  it("keeps the eight photo limit", () => { expect(photoPathsSchema.safeParse(Array.from({ length: 9 }, (_, i) => `owner/${i}.jpg`)).success).toBe(false); });
});