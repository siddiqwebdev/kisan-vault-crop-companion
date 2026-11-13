import { describe, expect, it } from "vitest";
import { contactSchema, newsletterSchema } from "@/lib/market/submissions";

describe("Public submission validation", () => {
  it("accepts a valid contact message", () => {
    expect(contactSchema.parse({ name: " Farmer ", email: "", phone: "", message: "Please call me" }).name).toBe("Farmer");
  });
  it("rejects blank or oversized contact messages", () => {
    for (const message of ["", " ", "x".repeat(2001)]) {
      expect(contactSchema.safeParse({ name: "Farmer", email: "", phone: "", message }).success).toBe(false);
    }
  });
  it("strips caller-supplied IDs and timestamps", () => {
    const parsed = contactSchema.parse({ name: "Farmer", email: "", phone: "", message: "Please call me", id: "injected", created_at: "future" });
    expect(parsed).not.toHaveProperty("id");
    expect(parsed).not.toHaveProperty("created_at");
  });
  it("normalizes newsletter addresses and strips extra fields", () => {
    expect(newsletterSchema.parse({ email: " FARMER@example.com ", id: "injected" })).toEqual({ email: "farmer@example.com" });
  });
  it("rejects invalid subscriber addresses", () => {
    expect(newsletterSchema.safeParse({ email: "invalid" }).success).toBe(false);
  });
});