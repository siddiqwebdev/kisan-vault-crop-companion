import { z } from "zod";

const locationId = z.string().uuid().nullable();
export const genderSchema = z.enum(["", "male", "female", "other", "prefer_not_to_say"]);
export const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Enter your full name").max(100),
  gender: genderSchema,
  profession: z.string().trim().max(100),
  phone: z.string().trim().max(30),
  village: z.string().trim().max(100),
  preferred_language: z.string().trim().min(1).max(10),
  address: z.string().trim().max(1000),
  country_id: locationId,
  state_id: locationId,
  district_id: locationId,
  mandal_id: locationId,
  village_id: locationId,
}).superRefine((v, ctx) => {
  const fields = ["country_id", "state_id", "district_id", "mandal_id", "village_id"] as const;
  for (let i = 1; i < fields.length; i++) {
    const child = fields[i];
    const parent = fields[i - 1];
    if (child && parent && v[child] && !v[parent]) ctx.addIssue({ code: "custom", path: [child], message: "Select the parent address first" });
  }
});
export type CustomerProfile = z.infer<typeof profileSchema>;
export const emptyProfile: CustomerProfile = {
  full_name: "", gender: "", profession: "", phone: "", village: "", preferred_language: "en",
  address: "", country_id: null, state_id: null, district_id: null, mandal_id: null, village_id: null,
};
export const profileAddressFields = [
  { field: "country_id", level: "country", label: "Country" },
  { field: "state_id", level: "state", label: "State" },
  { field: "district_id", level: "district", label: "District" },
  { field: "mandal_id", level: "mandal", label: "Mandal" },
  { field: "village_id", level: "village", label: "Nearest village" },
] as const;
export function changeProfileAddress(profile: CustomerProfile, index: number, id: string): CustomerProfile {
  const next = { ...profile };
  profileAddressFields.forEach(({ field }, i) => { if (i === index) next[field] = id || null; else if (i > index) next[field] = null; });
  next.village = "";
  return next;
}
export function validProfileAddress(profile: CustomerProfile, locations: { id: string; level: string; parent_id: string | null }[]) {
  return profileAddressFields.every(({ field, level }, index) => {
    const id = profile[field];
    if (!id) return true;
    const previous = profileAddressFields[index - 1];
    const parent = previous ? profile[previous.field] : null;
    return locations.some((l) => l.id === id && l.level === level && l.parent_id === parent);
  });
}