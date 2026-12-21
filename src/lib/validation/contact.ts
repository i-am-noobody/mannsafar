import { z } from "zod";

export const publicContactSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.email().max(254).transform((email) => email.toLowerCase()),
    phone: z.string().trim().max(40).default(""),
    message: z.string().trim().min(10).max(4000),
    privacyConsent: z.literal(true),
    website: z.string().max(0).optional(),
  })
  .strict();
