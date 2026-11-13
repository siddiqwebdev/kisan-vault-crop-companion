import { z } from "zod";

export const MAX_LISTING_PHOTOS = 8;
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
export const MIN_PHOTO_EDGE = 800;
export const photoPathsSchema = z.array(z.string().min(1).max(300)).max(MAX_LISTING_PHOTOS)
  .refine((paths) => new Set(paths).size === paths.length, "Do not add repeated photos");

export function photoQualityError(photo: { type: string; size: number; width: number; height: number }) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) return "Use JPG, PNG or WebP photos";
  if (photo.size > MAX_PHOTO_BYTES) return "Choose a photo smaller than 8 MB";
  if (Math.min(photo.width, photo.height) < MIN_PHOTO_EDGE) return "Choose a high-quality photo at least 800 pixels on each side";
  return null;
}

export async function inspectPhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  const width = bitmap.width, height = bitmap.height;
  bitmap.close();
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  const fingerprint = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return { width, height, fingerprint };
}