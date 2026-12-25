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
import {
  getInlineImageReferences,
  replaceInlineImageUrls,
  type BlogContentDocument,
} from "@/lib/blog-content";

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

const PUBLIC_CONTENT_RESOURCES: ReadonlySet<AdminResource> = new Set([
  "profile",
  "qualifications",
  "services",
  "blog-categories",
  "blog-posts",
  "testimonials",
  "settings",
  "pages",
  "faqs",
]);

const RESOURCE_FILTERS: Record<AdminResource, readonly string[]> = {
  profile: [],
  qualifications: [],
  services: ["active", "inactive"],
  "blog-categories": [],
  "blog-posts": ["DRAFT", "PUBLISHED"],
  testimonials: ["PENDING", "GRANTED", "REVOKED", "published"],
  "contact-messages": ["NEW", "READ", "REPLIED", "ARCHIVED"],
  "availability-rules": ["active", "inactive"],
  "availability-exceptions": ["BLOCKED", "AVAILABLE"],
  settings: [],
  pages: ["published", "unpublished"],
  faqs: ["active", "inactive"],
};

export function isPublicContentResource(
  resource: AdminResource,
): boolean {
  return PUBLIC_CONTENT_RESOURCES.has(resource);
}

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

const adminBlogPostInclude = {
  category: { select: { id: true, name: true } },
  featuredImage: {
    select: {
      id: true,
      provider: true,
      url: true,
      originalFilename: true,
      contentType: true,
      format: true,
      byteSize: true,
      width: true,
      height: true,
      altText: true,
      caption: true,
      createdAt: true,
    },
  },
};

async function prepareBlogContent(
  transaction: Prisma.TransactionClient,
  document: BlogContentDocument,
) {
  const references = getInlineImageReferences(document);
  const mediaIds = [...new Set(references.map((reference) => reference.mediaAssetId))];
  if (mediaIds.length === 0) {
    return { document, references };
  }

  const assets = await transaction.mediaAsset.findMany({
    where: { id: { in: mediaIds } },
    select: { id: true, url: true },
  });
  if (assets.length !== mediaIds.length) {
    throw new AdminApiError(
      "One or more inline images are no longer available in the media library.",
      400,
    );
  }
  const urls = new Map(assets.map((asset) => [asset.id, asset.url]));
  return {
    document: replaceInlineImageUrls(document, urls),
    references,
  };
}

async function assertMediaAssetExists(
  transaction: Prisma.TransactionClient,
  mediaAssetId: string | null | undefined,
) {
  if (!mediaAssetId) {
    return;
  }
  const asset = await transaction.mediaAsset.findUnique({
    where: { id: mediaAssetId },
    select: { id: true },
  });
  if (!asset) {
    throw new AdminApiError(
      "The selected featured image is no longer available.",
      400,
    );
  }
}

async function syncInlineImages(
  transaction: Prisma.TransactionClient,
  blogPostId: string,
  references: Array<{ nodeId: string; mediaAssetId: string }>,
) {
  await transaction.blogPostInlineImage.deleteMany({ where: { blogPostId } });
  if (references.length) {
    await transaction.blogPostInlineImage.createMany({
      data: references.map((reference) => ({
        blogPostId,
        nodeId: reference.nodeId,
        mediaAssetId: reference.mediaAssetId,
      })),
    });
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
  requestedSearch = "",
  requestedFilter = "",
): Promise<ResourcePage> {
  const prisma = getPrismaClient();
  const page = validatePage(requestedPage, "page");
  const pageSize = Math.min(validatePage(requestedPageSize, "page size"), 100);
  const skip = (page - 1) * pageSize;
  const searchResult = z.string().trim().max(120).safeParse(requestedSearch);
  if (!searchResult.success) {
    throw new AdminApiError("Search text must be 120 characters or fewer.", 400);
  }
  const search = searchResult.data;
  const filter = requestedFilter.trim();
  if (filter && !RESOURCE_FILTERS[resource].includes(filter)) {
    throw new AdminApiError("The selected filter is not valid.", 400);
  }
  const match = { contains: search, mode: "insensitive" as const };
  const paginate = <T>(items: T[], total: number): ResourcePage => ({
    items,
    page,
    pageSize,
    total,
  });

  switch (resource) {
    case "profile": {
      const where: Prisma.TherapistProfileWhereInput = search
        ? {
            id: "primary",
            OR: [
              { displayName: match },
              { professionalTitle: match },
              { shortBio: match },
              { biography: match },
              { therapeuticApproach: match },
            ],
          }
        : { id: "primary" };
      const profile = await prisma.therapistProfile.findUnique({
        where: { id: "primary" },
        include: {
          qualifications: {
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          },
        },
      });
      const matches = profile && (!search || await prisma.therapistProfile.count({ where })) ? [profile] : [];
      return paginate(matches, matches.length);
    }
    case "qualifications": {
      const where: Prisma.TherapistQualificationWhereInput = {
        profileId: "primary",
        ...(search
          ? {
              OR: [{ title: match }, { institution: match }],
            }
          : {}),
      };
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
      const where: Prisma.ServiceWhereInput = {
        ...(filter ? { isActive: filter === "active" } : {}),
        ...(search
          ? {
              OR: [
                { slug: match },
                { title: match },
                { shortDescription: match },
                { description: match },
              ],
            }
          : {}),
      };
      const [items, total] = await prisma.$transaction([
        prisma.service.findMany({
          where,
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          skip,
          take: pageSize,
        }),
        prisma.service.count({ where }),
      ]);
      return paginate(items, total);
    }
    case "blog-categories": {
      const where: Prisma.BlogCategoryWhereInput = search
        ? { OR: [{ name: match }, { slug: match }] }
        : {};
      const [items, total] = await prisma.$transaction([
        prisma.blogCategory.findMany({
          where,
          orderBy: { name: "asc" },
          skip,
          take: pageSize,
        }),
        prisma.blogCategory.count({ where }),
      ]);
      return paginate(items, total);
    }
    case "blog-posts": {
      const where: Prisma.BlogPostWhereInput = {
        ...(filter
          ? { status: filter === "DRAFT" ? "DRAFT" : "PUBLISHED" }
          : {}),
        ...(search
          ? {
              OR: [
                { title: match },
                { slug: match },
                { excerpt: match },
                { introduction: match },
                { content: match },
              ],
            }
          : {}),
      };
      const [items, total] = await prisma.$transaction([
        prisma.blogPost.findMany({
          where,
          include: adminBlogPostInclude,
          orderBy: [{ updatedAt: "desc" }],
          skip,
          take: pageSize,
        }),
        prisma.blogPost.count({ where }),
      ]);
      return paginate(items, total);
    }
    case "testimonials": {
      const where: Prisma.TestimonialWhereInput = {
        ...(filter === "published"
          ? {
              isPublished: true,
              consentStatus: "GRANTED",
              consentGrantedAt: { not: null },
            }
          : filter
            ? {
                consentStatus:
                  filter === "PENDING"
                    ? "PENDING"
                    : filter === "GRANTED"
                      ? "GRANTED"
                      : "REVOKED",
              }
            : {}),
        ...(search
          ? { OR: [{ quote: match }, { attribution: match }] }
          : {}),
      };
      const [items, total] = await prisma.$transaction([
        prisma.testimonial.findMany({
          where,
          include: { service: { select: { id: true, title: true } } },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          skip,
          take: pageSize,
        }),
        prisma.testimonial.count({ where }),
      ]);
      return paginate(items, total);
    }
    case "contact-messages": {
      const where: Prisma.ContactMessageWhereInput = {
        ...(filter
          ? {
              status:
                filter === "NEW"
                  ? "NEW"
                  : filter === "READ"
                    ? "READ"
                    : filter === "REPLIED"
                      ? "REPLIED"
                      : "ARCHIVED",
            }
          : {}),
        ...(search
          ? {
              OR: [
                { name: match },
                { email: match },
                { phone: match },
                { message: match },
              ],
            }
          : {}),
      };
      const [items, total] = await prisma.$transaction([
        prisma.contactMessage.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: pageSize,
        }),
        prisma.contactMessage.count({ where }),
      ]);
      return paginate(items, total);
    }
    case "availability-rules": {
      const where: Prisma.AvailabilityRuleWhereInput = {
        ...(filter ? { isActive: filter === "active" } : {}),
        ...(search
          ? {
              OR: [
                { startTime: match },
                { endTime: match },
                { timezone: match },
              ],
            }
          : {}),
      };
      const [items, total] = await prisma.$transaction([
        prisma.availabilityRule.findMany({
          where,
          include: { service: { select: { id: true, title: true } } },
          orderBy: [{ weekday: "asc" }, { startTime: "asc" }],
          skip,
          take: pageSize,
        }),
        prisma.availabilityRule.count({ where }),
      ]);
      return paginate(items, total);
    }
    case "availability-exceptions": {
      const where: Prisma.AvailabilityExceptionWhereInput = {
        ...(filter ? { type: filter === "BLOCKED" ? "BLOCKED" : "AVAILABLE" } : {}),
        ...(search ? { reason: match } : {}),
      };
      const [items, total] = await prisma.$transaction([
        prisma.availabilityException.findMany({
          where,
          include: { service: { select: { id: true, title: true } } },
          orderBy: { date: "desc" },
          skip,
          take: pageSize,
        }),
        prisma.availabilityException.count({ where }),
      ]);
      return paginate(items, total);
    }
    case "settings": {
      const settings = await prisma.siteSettings.findUnique({
        where: { id: "primary" },
      });
      const matches =
        settings &&
        (!search ||
          [
            settings.siteName,
            settings.siteDescription,
            settings.contactEmail,
            settings.contactPhone,
            settings.contactAddress,
          ].some((value) => value.toLocaleLowerCase().includes(search.toLocaleLowerCase())))
          ? [settings]
          : [];
      return paginate(matches, matches.length);
    }
    case "pages": {
      const where: Prisma.PublicPageContentWhereInput = {
        ...(filter ? { isPublished: filter === "published" } : {}),
        ...(search
          ? {
              OR: [
                { slug: match },
                { title: match },
                { description: match },
                { body: match },
              ],
            }
          : {}),
      };
      const [items, total] = await prisma.$transaction([
        prisma.publicPageContent.findMany({
          where,
          orderBy: { slug: "asc" },
          skip,
          take: pageSize,
        }),
        prisma.publicPageContent.count({ where }),
      ]);
      return paginate(items, total);
    }
    case "faqs": {
      const where: Prisma.FaqItemWhereInput = {
        ...(filter ? { isActive: filter === "active" } : {}),
        ...(search
          ? { OR: [{ question: match }, { answer: match }] }
          : {}),
      };
      const [items, total] = await prisma.$transaction([
        prisma.faqItem.findMany({
          where,
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          skip,
          take: pageSize,
        }),
        prisma.faqItem.count({ where }),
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
        include: adminBlogPostInclude,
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
      return prisma.$transaction(async (transaction) => {
        const content = data.contentJson
          ? await prepareBlogContent(transaction, data.contentJson)
          : null;
        await assertMediaAssetExists(
          transaction,
          data.featuredImageId,
        );
        const post = await transaction.blogPost.create({
          data: {
            ...data,
            ...(content ? { contentJson: content.document } : {}),
            ...(!data.featuredImageId
              ? { featuredImageAlt: "", featuredImageCaption: "" }
              : {}),
            publishedAt: data.status === "PUBLISHED" ? new Date() : null,
          },
          include: adminBlogPostInclude,
        });
        if (content) {
          await syncInlineImages(transaction, post.id, content.references);
        }
        return post;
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
      return prisma.$transaction(async (transaction) => {
        const existing = await transaction.blogPost.findUnique({
          where: { id },
          select: { status: true, publishedAt: true },
        });
        if (!existing) {
          throw new AdminApiError("The requested record was not found.", 404);
        }

        const content = data.contentJson
          ? await prepareBlogContent(transaction, data.contentJson)
          : null;
        await assertMediaAssetExists(
          transaction,
          data.featuredImageId,
        );
        const nextStatus = data.status ?? existing.status;
        const publishedAt =
          nextStatus === "DRAFT"
            ? null
            : existing.status === "PUBLISHED" && existing.publishedAt
              ? existing.publishedAt
              : new Date();
        const updateData: Prisma.BlogPostUpdateInput = {
          ...data,
          ...(content ? { contentJson: content.document } : {}),
          ...(data.featuredImageId === null
            ? { featuredImageAlt: "", featuredImageCaption: "" }
            : {}),
          publishedAt,
        };
        if (data.content !== undefined && data.contentJson === undefined) {
          updateData.contentJson = Prisma.DbNull;
        }
        const post = await transaction.blogPost.update({
          where: { id },
          data: updateData,
          include: adminBlogPostInclude,
        });
        if (content) {
          await syncInlineImages(transaction, id, content.references);
        }
        if (data.content !== undefined && data.contentJson === undefined) {
          await syncInlineImages(transaction, id, []);
        }
        return post;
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
