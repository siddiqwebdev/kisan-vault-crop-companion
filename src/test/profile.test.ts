import { describe, expect, it } from "vitest";
import { changeProfileAddress, emptyProfile, profileSchema, validProfileAddress } from "../lib/market/profile";

const ids = [1, 2, 3, 4, 5].map((n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`);
const profile = { ...emptyProfile, full_name: "Customer", country_id: ids[0] ?? null, state_id: ids[1] ?? null, district_id: ids[2] ?? null, mandal_id: ids[3] ?? null, village_id: ids[4] ?? null };
const locations = ["country", "state", "district", "mandal", "village"].map((level, i) => ({ id: ids[i] ?? "", level, parent_id: ids[i - 1] ?? null }));
describe("customer profile", () => {
  it("accepts personal details and a complete address", () => {
    const result = profileSchema.parse({ ...profile, gender: "female", profession: "Farmer", preferred_language: "te", phone: "9876543210", address: "House 12" });
    expect(result).toMatchObject({ gender: "female", profession: "Farmer", preferred_language: "te", phone: "9876543210", address: "House 12", mandal_id: ids[3] });
    expect(validProfileAddress(result, locations)).toBe(true);
  });
  it("clears all descendants when country changes", () => {
    expect(changeProfileAddress(profile, 0, "")).toMatchObject({ country_id: null, state_id: null, district_id: null, mandal_id: null, village_id: null });
  });
  it("rejects a mandal without a district", () => {
    expect(profileSchema.safeParse({ ...profile, district_id: null }).success).toBe(false);
  });
  it("does not mislabel towns as mandals", () => {
    expect(validProfileAddress(profile, locations.map((l) => l.level === "mandal" ? { ...l, level: "town" } : l))).toBe(false);
  });
  it("rejects villages from a different mandal", () => {
    expect(validProfileAddress(profile, locations.map((l) => l.level === "village" ? { ...l, parent_id: ids[2] ?? null } : l))).toBe(false);
  });
});