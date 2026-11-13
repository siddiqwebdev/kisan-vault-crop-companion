import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255).or(z.literal("")),
  phone: z.string().trim().max(30),
  message: z.string().trim().min(5, "Please write a short message").max(2000),
});
export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
});