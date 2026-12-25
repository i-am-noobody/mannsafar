import { z } from "zod";
import { blogContentDocumentSchema } from "@/lib/blog-content";

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const shortText = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max);
const currencySchema = z.string().regex(/^[A-Z]{3}$/);
const timeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const profileImageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine((value) => {
    if (value.startsWith("/")) {
      return !value.startsWith("//") && !value.includes("..") && !value.includes("\\");
    }

    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
    } catch (error) {
      if (error instanceof TypeError) {
        return false;
      }
      throw error;
    }
  }, {
    message: "Use a local image path or a secure Cloudinary image URL.",
  });

function validTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch (error) {
    if (error instanceof RangeError) {
      return false;
    }

    throw error;
  }
}

function requireAtLeastOneField<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
) {
  return schema.partial().refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field to update.",
  });
}

export const profileCreateSchema = z
  .object({
    displayName: optionalText(120),
    professionalTitle: optionalText(160),
    shortBio: optionalText(600),
    biography: optionalText(8000),
    therapeuticApproach: optionalText(8000),
    imageUrl: profileImageUrlSchema,
    imageAlt: optionalText(240),
  })
  .strict();
export const profileUpdateSchema = requireAtLeastOneField(profileCreateSchema);

export const qualificationCreateSchema = z
  .object({
    title: shortText(200),
    institution: optionalText(200).default(""),
    year: z.number().int().min(1900).max(2200).nullable().optional(),
    sortOrder: z.number().int().min(0).max(10_000).default(0),
  })
  .strict();
export const qualificationUpdateSchema =
  requireAtLeastOneField(qualificationCreateSchema);

export const serviceCreateSchema = z
  .object({
    slug: slugSchema,
    title: shortText(160),
    shortDescription: shortText(500),
    description: shortText(2000),
    content: optionalText(12_000).default(""),
    durationMinutes: z.number().int().min(15).max(240).default(50),
    feeCents: z.number().int().min(0).max(10_000_000).default(0),
    currency: currencySchema.default("USD"),
    isActive: z.boolean().default(false),
    sortOrder: z.number().int().min(0).max(10_000).default(0),
  })
  .strict();
export const serviceUpdateSchema = requireAtLeastOneField(serviceCreateSchema);

export const blogCategoryCreateSchema = z
  .object({
    slug: slugSchema,
    name: shortText(100),
  })
  .strict();
export const blogCategoryUpdateSchema = requireAtLeastOneField(
  blogCategoryCreateSchema,
);

const blogPostFields = z
  .object({
    slug: slugSchema,
    title: shortText(180),
    excerpt: shortText(500),
    introduction: optionalText(2000).default(""),
    content: optionalText(30_000).default(""),
    contentJson: blogContentDocumentSchema.optional(),
    featuredImageId: z.uuid().nullable().optional(),
    featuredImageAlt: optionalText(500).default(""),
    featuredImageCaption: optionalText(500).default(""),
    status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
    categoryId: z.uuid().nullable().optional(),
  })
  .strict();

export const blogPostCreateSchema = blogPostFields;
export const blogPostUpdateSchema = requireAtLeastOneField(blogPostFields);

const testimonialFields = z
  .object({
    quote: shortText(3000),
    attribution: optionalText(160).default("Shared anonymously"),
    consentStatus: z.enum(["PENDING", "GRANTED", "REVOKED"]).default("PENDING"),
    consentGrantedAt: z.iso.datetime().nullable().optional(),
    isPublished: z.boolean().default(false),
    sortOrder: z.number().int().min(0).max(10_000).default(0),
    serviceId: z.uuid().nullable().optional(),
  });

export const testimonialCreateSchema = testimonialFields;
export const testimonialUpdateSchema =
  requireAtLeastOneField(testimonialFields);

export const contactMessageCreateSchema = z
  .object({
    name: shortText(120),
    email: z.email().max(254).transform((email) => email.toLowerCase()),
    phone: optionalText(40).default(""),
    message: shortText(4000),
    privacyConsent: z.literal(true),
    status: z.enum(["NEW", "READ", "REPLIED", "ARCHIVED"]).default("NEW"),
  })
  .strict();

export const contactMessageUpdateSchema = requireAtLeastOneField(
  contactMessageCreateSchema,
);

const availabilityRuleObject = z
  .object({
    weekday: z.number().int().min(0).max(6),
    startTime: timeSchema,
    endTime: timeSchema,
    slotDurationMinutes: z.number().int().min(15).max(240).default(50),
    timezone: z.string().trim().min(1).max(100).refine(validTimeZone, {
      message: "Enter a valid IANA timezone.",
    }),
    isActive: z.boolean().default(true),
    serviceId: z.uuid().nullable().optional(),
  })
  .strict();

const availabilityRuleFields = availabilityRuleObject.refine(
    (value) =>
      value.startTime === undefined ||
      value.endTime === undefined ||
      value.endTime > value.startTime,
    {
    path: ["endTime"],
    message: "The end time must be later than the start time.",
    },
  );

export const availabilityRuleCreateSchema = availabilityRuleFields;
export const availabilityRuleUpdateSchema =
  requireAtLeastOneField(availabilityRuleObject)
    .refine(
      (value) =>
        (value.startTime === undefined) ===
        (value.endTime === undefined),
      {
        path: ["endTime"],
        message: "Provide both times when changing availability hours.",
      },
    )
    .refine(
      (value) =>
        value.startTime === undefined ||
        value.endTime === undefined ||
        value.endTime > value.startTime,
      {
        path: ["endTime"],
        message: "The end time must be later than the start time.",
      },
    );

const availabilityExceptionObject = z
  .object({
    date: z.iso.date(),
    type: z.enum(["BLOCKED", "AVAILABLE"]).default("BLOCKED"),
    startTime: timeSchema.nullable().optional(),
    endTime: timeSchema.nullable().optional(),
    reason: optionalText(500).default(""),
    serviceId: z.uuid().nullable().optional(),
  })
  .strict();

function validateAvailabilityException(
  value: { startTime?: string | null; endTime?: string | null },
  context: z.RefinementCtx,
) {
  const hasStart = Boolean(value.startTime);
  const hasEnd = Boolean(value.endTime);

  if (hasStart !== hasEnd) {
    context.addIssue({
      code: "custom",
      path: ["endTime"],
      message: "Provide both times for a partial-day exception.",
    });
  }

  if (hasStart && hasEnd && value.endTime! <= value.startTime!) {
    context.addIssue({
      code: "custom",
      path: ["endTime"],
      message: "The end time must be later than the start time.",
    });
  }
}

const availabilityExceptionFields =
  availabilityExceptionObject.superRefine(validateAvailabilityException);

export const availabilityExceptionCreateSchema =
  availabilityExceptionFields;
export const availabilityExceptionUpdateSchema = requireAtLeastOneField(
  availabilityExceptionObject,
).superRefine(validateAvailabilityException);

const settingsFields = z
  .object({
    siteName: shortText(120),
    siteDescription: optionalText(600),
    contactEmail: z.union([z.literal(""), z.email().max(254)]),
    contactPhone: optionalText(50),
    contactAddress: optionalText(300),
    currency: currencySchema,
    timezone: z.string().trim().min(1).max(100).refine(validTimeZone, {
      message: "Enter a valid IANA timezone.",
    }),
    depositPercent: z.number().int().min(0).max(100),
    bookingEnabled: z.boolean(),
    homeHeroEyebrow: optionalText(180),
    homeHeroTitle: optionalText(300),
    homeHeroDescription: optionalText(1200),
    homeHeroNote: optionalText(300),
    homeAboutHeading: optionalText(300),
    homeAboutBody: optionalText(2000),
    homeServicesHeading: optionalText(300),
    homeServicesBody: optionalText(2000),
    homeApproachHeading: optionalText(300),
    homeApproachBody: optionalText(2000),
    homeTestimonialsHeading: optionalText(300),
    homeTestimonialsBody: optionalText(2000),
    homeArticlesHeading: optionalText(300),
    homeArticlesBody: optionalText(2000),
    homeFaqHeading: optionalText(300),
    homeFaqBody: optionalText(2000),
    onlineHeading: optionalText(300),
    onlineBody: optionalText(2000),
    bookingHeading: optionalText(300),
    bookingBody: optionalText(2000),
    privacyPolicy: optionalText(20_000),
    termsAndConditions: optionalText(20_000),
  })
  .strict();

export const settingsCreateSchema = settingsFields;
export const settingsUpdateSchema = requireAtLeastOneField(settingsFields);

export const pageContentCreateSchema = z
  .object({
    slug: slugSchema,
    eyebrow: optionalText(180).default(""),
    title: shortText(240),
    description: optionalText(1200).default(""),
    body: optionalText(20_000).default(""),
    isPublished: z.boolean().default(true),
  })
  .strict();
export const pageContentUpdateSchema =
  requireAtLeastOneField(pageContentCreateSchema);

const faqFields = z
  .object({
    question: shortText(500),
    answer: shortText(4000),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().min(0).max(10_000).default(0),
  })
  .strict();

export const faqCreateSchema = faqFields;
export const faqUpdateSchema = requireAtLeastOneField(faqFields);
