import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getPrismaClient } from "@/lib/prisma";
import {
  availabilityExceptionCreateSchema,
  availabilityExceptionUpdateSchema,
  availabilityRuleCreateSchema,
  availabilityRuleUpdateSchema,
  blogCategoryCreateSchema,
  blogCategoryUpdateSchema,
  blogPostCreateSchema,
  blogPostUpdateSchema,
  contactMessageCreateSchema,
  contactMessageUpdateSchema,
  faqCreateSchema,
  faqUpdateSchema,
  pageContentCreateSchema,
  pageContentUpdateSchema,
  profileCreateSchema,
  profileUpdateSchema,
  qualificationCreateSchema,
  qualificationUpdateSchema,
  serviceCreateSchema,
  serviceUpdateSchema,
  settingsCreateSchema,
  settingsUpdateSchema,
  testimonialCreateSchema,
  testimonialUpdateSchema,
} from "@/lib/validation/admin";

export const ADMIN_RESOURCES = [
  "profile",
  "qualifications",
  "services",
  "blog-categories",
  "blog-posts",
  "testimonials",
  "contact-messages",
  "availability-rules",
  "availability-exceptions",
  "settings",
  "pages",
  "faqs",
] as const;

export type AdminResource = (typeof ADMIN_RESOURCES)[number];

export type ResourcePage = {
  items: unknown[];
  page: number;
  pageSize: number;
  total: number;
};

export class AdminApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly issues?: Array<{ path: string; message: string }>,
  ) {
    super(message);
    this.name = "AdminApiError";
  }
}

export function isAdminResource(value: string): value is AdminResource {
  return ADMIN_RESOURCES.includes(value as AdminResource);
}

function parseInput<T extends z.ZodType>(
  schema: T,
  input: unknown,
): z.output<T> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new AdminApiError(
      "Review the highlighted fields and try again.",
      400,
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  return parsed.data;
}

function parseId(resource: AdminResource, id: string): string {
  if (resource === "profile" || resource === "settings") {
    if (id === "primary") {
      return id;
    }
    throw new AdminApiError("The requested record was not found.", 404);
  }

  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) {
    throw new AdminApiError("The requested record was not found.", 404);
  }
  return parsed.data;
}

function validatePage(value: number, label: string): number {
  if (!Number.isInteger(value) || value < 1) {
    throw new AdminApiError(`The ${label} value must be a positive integer.`, 400);
  }
  return value;
}

export async function listAdminResource(
  resource: AdminResource,
  requestedPage: number,
  requestedPageSize: number,
): Promise<ResourcePage> {
  const prisma = getPrismaClient();
  const page = validatePage(requestedPage, "page");
  const pageSize = Math.min(validatePage(requestedPageSize, "page size"), 100);
  const skip = (page - 1) * pageSize;
  const paginate = <T>(items: T[], total: number): ResourcePage => ({
    items,
    page,
    pageSize,
    total,
  });

  switch (resource) {
    case "profile": {
      const profile = await prisma.therapistProfile.findUnique({
        where: { id: "primary" },
        include: {
          qualifications: {
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          },
        },
      });
      return paginate(profile ? [profile] : [], profile ? 1 : 0);
    }
    case "qualifications": {
      const where = { profileId: "primary" };
      const [items, total] = await prisma.$transaction([
        prisma.therapistQualification.findMany({
          where,
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        }),
        prisma.therapistQualification.count({ where }),
      ]);
      return paginate(items, total);
    }
    case "services": {
      const [items, total] = await prisma.$transaction([
        prisma.service.findMany({
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          skip,
          take: pageSize,
        }),
        prisma.service.count(),
      ]);
      return paginate(items, total);
    }
    case "blog-categories": {
      const [items, total] = await prisma.$transaction([
        prisma.blogCategory.findMany({
          orderBy: { name: "asc" },
          skip,
          take: pageSize,
        }),
        prisma.blogCategory.count(),
      ]);
      return paginate(items, total);
    }
    case "blog-posts": {
      const [items, total] = await prisma.$transaction([
        prisma.blogPost.findMany({
          include: { category: { select: { id: true, name: true } } },
          orderBy: [{ updatedAt: "desc" }],
          skip,
          take: pageSize,
        }),
        prisma.blogPost.count(),
      ]);
      return paginate(items, total);
    }
    case "testimonials": {
      const [items, total] = await prisma.$transaction([
        prisma.testimonial.findMany({
          include: { service: { select: { id: true, title: true } } },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          skip,
          take: pageSize,
        }),
        prisma.testimonial.count(),
      ]);
      return paginate(items, total);
    }
    case "contact-messages": {
      const [items, total] = await prisma.$transaction([
        prisma.contactMessage.findMany({
          orderBy: { createdAt: "desc" },
          skip,
          take: pageSize,
        }),
        prisma.contactMessage.count(),
      ]);
      return paginate(items, total);
    }
    case "availability-rules": {
      const [items, total] = await prisma.$transaction([
        prisma.availabilityRule.findMany({
          include: { service: { select: { id: true, title: true } } },
          orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
          skip,
          take: pageSize,
        }),
        prisma.availabilityRule.count(),
      ]);
      return paginate(items, total);
    }
    case "availability-exceptions": {
      const [items, total] = await prisma.$transaction([
        prisma.availabilityException.findMany({
          include: { service: { select: { id: true, title: true } } },
          orderBy: { date: "desc" },
          skip,
          take: pageSize,
        }),
        prisma.availabilityException.count(),
      ]);
      return paginate(items, total);
    }
    case "settings": {
      const settings = await prisma.siteSettings.findUnique({
        where: { id: "primary" },
      });
      return paginate(settings ? [settings] : [], settings ? 1 : 0);
    }
    case "pages": {
      const [items, total] = await prisma.$transaction([
        prisma.publicPageContent.findMany({
          orderBy: { slug: "asc" },
          skip,
          take: pageSize,
        }),
        prisma.publicPageContent.count(),
      ]);
      return paginate(items, total);
    }
    case "faqs": {
      const [items, total] = await prisma.$transaction([
        prisma.faqItem.findMany({
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          skip,
          take: pageSize,
        }),
        prisma.faqItem.count(),
      ]);
      return paginate(items, total);
    }
  }
}

export async function getAdminResource(
  resource: AdminResource,
  rawId: string,
): Promise<unknown> {
  const prisma = getPrismaClient();
  const id = parseId(resource, rawId);

  switch (resource) {
    case "profile":
      return prisma.therapistProfile.findUniqueOrThrow({
        where: { id },
        include: { qualifications: { orderBy: { sortOrder: "asc" } } },
      });
    case "qualifications":
      return prisma.therapistQualification.findUniqueOrThrow({ where: { id } });
    case "services":
      return prisma.service.findUniqueOrThrow({ where: { id } });
    case "blog-categories":
      return prisma.blogCategory.findUniqueOrThrow({ where: { id } });
    case "blog-posts":
      return prisma.blogPost.findUniqueOrThrow({
        where: { id },
        include: { category: { select: { id: true, name: true } } },
      });
    case "testimonials":
      return prisma.testimonial.findUniqueOrThrow({ where: { id } });
    case "contact-messages":
      return prisma.contactMessage.findUniqueOrThrow({ where: { id } });
    case "availability-rules":
      return prisma.availabilityRule.findUniqueOrThrow({ where: { id } });
    case "availability-exceptions":
      return prisma.availabilityException.findUniqueOrThrow({ where: { id } });
    case "settings":
      if (id !== "primary") {
        throw new AdminApiError("The requested record was not found.", 404);
      }
      return prisma.siteSettings.findUniqueOrThrow({ where: { id } });
    case "pages":
      return prisma.publicPageContent.findUniqueOrThrow({ where: { id } });
    case "faqs":
      return prisma.faqItem.findUniqueOrThrow({ where: { id } });
  }
}

export async function createAdminResource(
  resource: AdminResource,
  input: unknown,
): Promise<unknown> {
  const prisma = getPrismaClient();
  switch (resource) {
    case "qualifications": {
      const data = parseInput(qualificationCreateSchema, input);
      return prisma.$transaction(async (transaction) => {
        await transaction.therapistProfile.upsert({
          where: { id: "primary" },
          create: { id: "primary" },
          update: {},
        });
        return transaction.therapistQualification.create({
          data: { ...data, profileId: "primary" },
        });
      });
    }
    case "services":
      return prisma.service.create({
        data: parseInput(serviceCreateSchema, input),
      });
    case "blog-categories":
      return prisma.blogCategory.create({
        data: parseInput(blogCategoryCreateSchema, input),
      });
    case "blog-posts": {
      const data = parseInput(blogPostCreateSchema, input);
      return prisma.blogPost.create({
        data: {
          ...data,
          publishedAt: data.status === "PUBLISHED" ? new Date() : null,
        },
        include: { category: { select: { id: true, name: true } } },
      });
    }
    case "testimonials": {
      const data = parseInput(testimonialCreateSchema, input);
      if (data.isPublished && data.consentStatus !== "GRANTED") {
        throw new AdminApiError(
          "Publication requires recorded client consent.",
          400,
        );
      }
      return prisma.testimonial.create({
        data: {
          ...data,
          consentGrantedAt:
            data.consentStatus === "GRANTED"
              ? data.consentGrantedAt
                ? new Date(data.consentGrantedAt)
                : new Date()
              : null,
        },
      });
    }
    case "contact-messages":
      return prisma.contactMessage.create({
        data: parseInput(contactMessageCreateSchema, input),
      });
    case "availability-rules":
      return prisma.availabilityRule.create({
        data: parseInput(availabilityRuleCreateSchema, input),
      });
    case "availability-exceptions": {
      const data = parseInput(availabilityExceptionCreateSchema, input);
      return prisma.availabilityException.create({
        data: {
          ...data,
          date: new Date(`${data.date}T00:00:00.000Z`),
        },
      });
    }
    case "pages":
      return prisma.publicPageContent.create({
        data: parseInput(pageContentCreateSchema, input),
      });
    case "faqs":
      return prisma.faqItem.create({
        data: parseInput(faqCreateSchema, input),
      });
    case "profile":
    case "settings":
      throw new AdminApiError(
        "This record is managed as a singleton and cannot be created here.",
        405,
      );
  }
}

export async function updateAdminResource(
  resource: AdminResource,
  rawId: string | undefined,
  input: unknown,
): Promise<unknown> {
  const prisma = getPrismaClient();
  if (resource === "profile" && !rawId) {
    const data = parseInput(profileUpdateSchema, input);
    return prisma.therapistProfile.upsert({
      where: { id: "primary" },
      create: { id: "primary", ...parseInput(profileCreateSchema, input) },
      update: data,
      include: { qualifications: { orderBy: { sortOrder: "asc" } } },
    });
  }

  if (resource === "settings" && !rawId) {
    const data = parseInput(settingsUpdateSchema, input);
    return prisma.siteSettings.upsert({
      where: { id: "primary" },
      create: { id: "primary", ...parseInput(settingsCreateSchema, input) },
      update: data,
    });
  }

  if (!rawId) {
    throw new AdminApiError("A record ID is required for this update.", 400);
  }

  const id = parseId(resource, rawId);
  switch (resource) {
    case "profile":
      if (id !== "primary") {
        throw new AdminApiError("The requested record was not found.", 404);
      }
      return prisma.therapistProfile.update({
        where: { id },
        data: parseInput(profileUpdateSchema, input),
        include: { qualifications: { orderBy: { sortOrder: "asc" } } },
      });
    case "qualifications":
      return prisma.therapistQualification.update({
        where: { id },
        data: parseInput(qualificationUpdateSchema, input),
      });
    case "services":
      return prisma.service.update({
        where: { id },
        data: parseInput(serviceUpdateSchema, input),
      });
    case "blog-categories":
      return prisma.blogCategory.update({
        where: { id },
        data: parseInput(blogCategoryUpdateSchema, input),
      });
    case "blog-posts": {
      const data = parseInput(blogPostUpdateSchema, input);
      return prisma.blogPost.update({
        where: { id },
        data: {
          ...data,
          ...(data.status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
          ...(data.status === "DRAFT" ? { publishedAt: null } : {}),
        },
        include: { category: { select: { id: true, name: true } } },
      });
    }
    case "testimonials": {
      const data = parseInput(testimonialUpdateSchema, input);
      const existing = await prisma.testimonial.findUnique({
        where: { id },
        select: {
          consentStatus: true,
          consentGrantedAt: true,
          isPublished: true,
        },
      });
      if (!existing) {
        throw new AdminApiError("The requested record was not found.", 404);
      }

      const consentStatus = data.consentStatus ?? existing.consentStatus;
      const isPublished = data.isPublished ?? existing.isPublished;
      if (isPublished && consentStatus !== "GRANTED") {
        throw new AdminApiError(
          "Publication requires recorded client consent.",
          400,
        );
      }
      return prisma.testimonial.update({
        where: { id },
        data: {
          ...data,
          ...(consentStatus === "GRANTED" && !existing.consentGrantedAt
            ? { consentGrantedAt: new Date() }
            : {}),
          ...(consentStatus === "REVOKED" ? { isPublished: false } : {}),
        },
      });
    }
    case "contact-messages":
      return prisma.contactMessage.update({
        where: { id },
        data: parseInput(contactMessageUpdateSchema, input),
      });
    case "availability-rules":
      return prisma.availabilityRule.update({
        where: { id },
        data: parseInput(availabilityRuleUpdateSchema, input),
      });
    case "availability-exceptions": {
      const data = parseInput(availabilityExceptionUpdateSchema, input);
      return prisma.availabilityException.update({
        where: { id },
        data: {
          ...data,
          ...(data.date ? { date: new Date(`${data.date}T00:00:00.000Z`) } : {}),
        },
      });
    }
    case "settings":
      if (id !== "primary") {
        throw new AdminApiError("The requested record was not found.", 404);
      }
      return updateAdminResource(resource, undefined, input);
    case "pages":
      return prisma.publicPageContent.update({
        where: { id },
        data: parseInput(pageContentUpdateSchema, input),
      });
    case "faqs":
      return prisma.faqItem.update({
        where: { id },
        data: parseInput(faqUpdateSchema, input),
      });
  }
}

export async function deleteAdminResource(
  resource: AdminResource,
  rawId: string,
): Promise<void> {
  const prisma = getPrismaClient();
  if (resource === "profile" || resource === "settings") {
    throw new AdminApiError(
      "Singleton profile and settings records cannot be deleted.",
      405,
    );
  }

  const id = parseId(resource, rawId);
  switch (resource) {
    case "qualifications":
      await prisma.therapistQualification.delete({ where: { id } });
      return;
    case "services":
      await prisma.service.delete({ where: { id } });
      return;
    case "blog-categories":
      await prisma.blogCategory.delete({ where: { id } });
      return;
    case "blog-posts":
      await prisma.blogPost.delete({ where: { id } });
      return;
    case "testimonials":
      await prisma.testimonial.delete({ where: { id } });
      return;
    case "contact-messages":
      await prisma.contactMessage.delete({ where: { id } });
      return;
    case "availability-rules":
      await prisma.availabilityRule.delete({ where: { id } });
      return;
    case "availability-exceptions":
      await prisma.availabilityException.delete({ where: { id } });
      return;
    case "pages":
      await prisma.publicPageContent.delete({ where: { id } });
      return;
    case "faqs":
      await prisma.faqItem.delete({ where: { id } });
      return;
  }
}

export function adminResourceErrorResponse(error: unknown): Response {
  if (error instanceof AdminApiError) {
    return Response.json(
      {
        error: error.message,
        ...(error.issues ? { issues: error.issues } : {}),
      },
      { status: error.status },
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return Response.json(
        { error: "A record with one of these values already exists." },
        { status: 409 },
      );
    }
    if (error.code === "P2025") {
      return Response.json(
        { error: "The requested record was not found." },
        { status: 404 },
      );
    }
    if (error.code === "P2003") {
      return Response.json(
        { error: "This record is still referenced by related content." },
        { status: 409 },
      );
    }
  }

  console.error("Admin content request failed.", error);
  return Response.json(
    { error: "The request could not be completed. Please try again." },
    { status: 500 },
  );
}

export async function parseRequestBody(request: Request): Promise<unknown> {
  const rawBody = await request.text();
  if (rawBody.length > 100_000) {
    throw new AdminApiError("The request body is too large.", 413);
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new AdminApiError("Enter a valid JSON request.", 400);
    }
    throw error;
  }
}
