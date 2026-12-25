import "server-only";
import {
  cacheLife,
  cacheTag,
  revalidatePath,
  revalidateTag,
} from "next/cache";
import { getPrismaClient } from "@/lib/prisma";
import type { PublicArticle } from "@/types/content";

const ARTICLE_PAGE_SIZE = 10;
export const PUBLIC_CONTENT_CACHE_TAG = "public-content";

export function revalidatePublicContent() {
  revalidateTag(PUBLIC_CONTENT_CACHE_TAG, { expire: 0 });
  revalidatePath("/(public)", "layout");
}

export async function getPublicSiteSettings() {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  return prisma.siteSettings.findUnique({ where: { id: "primary" } });
}

export async function getPublicProfile() {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  return prisma.therapistProfile.findUnique({
    where: { id: "primary" },
    include: {
      qualifications: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });
}

export async function getPublicPage(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  return prisma.publicPageContent.findFirst({
    where: { slug, isPublished: true },
  });
}

export async function getPublicServices() {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  return prisma.service.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      shortDescription: true,
      description: true,
      content: true,
      durationMinutes: true,
      feeCents: true,
      currency: true,
    },
  });
}

export async function getPublicService(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  return prisma.service.findFirst({
    where: { slug, isActive: true },
    select: {
      id: true,
      slug: true,
      title: true,
      shortDescription: true,
      description: true,
      content: true,
      durationMinutes: true,
      feeCents: true,
      currency: true,
    },
  });
}

export async function getPublishedArticles(
  requestedPage = 1,
  requestedPageSize = ARTICLE_PAGE_SIZE,
) {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const pageSize =
    Number.isSafeInteger(requestedPageSize) && requestedPageSize > 0
      ? Math.min(requestedPageSize, ARTICLE_PAGE_SIZE)
      : ARTICLE_PAGE_SIZE;
  const where = {
    status: "PUBLISHED" as const,
    publishedAt: { lte: new Date() },
  };
  const [records, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      include: {
        category: { select: { name: true } },
        featuredImage: {
          select: {
            id: true,
            url: true,
            altText: true,
            caption: true,
            width: true,
            height: true,
            format: true,
          },
        },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.blogPost.count({ where }),
  ]);

  return {
    items: records.flatMap((record): PublicArticle[] =>
      record.publishedAt ? [{ ...record, publishedAt: record.publishedAt }] : [],
    ),
    page,
    pageSize,
    total,
    pages: Math.ceil(total / pageSize),
  };
}

export async function getPublishedArticle(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  const article = await prisma.blogPost.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
    },
    include: {
      category: { select: { name: true } },
      featuredImage: {
        select: {
          id: true,
          url: true,
          altText: true,
          caption: true,
          width: true,
          height: true,
          format: true,
        },
      },
      inlineImages: {
        select: {
          nodeId: true,
          mediaAsset: {
            select: {
              id: true,
              url: true,
              altText: true,
              caption: true,
              width: true,
              height: true,
              format: true,
            },
          },
        },
      },
    },
  });

  if (!article || !article.publishedAt) {
    return null;
  }

  return { ...article, publishedAt: article.publishedAt };
}

export async function getPublishedTestimonials(limit = 6) {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  return prisma.testimonial.findMany({
    where: {
      isPublished: true,
      consentStatus: "GRANTED",
      consentGrantedAt: { not: null },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: limit,
    select: {
      id: true,
      quote: true,
      attribution: true,
      service: { select: { title: true } },
    },
  });
}

export async function getPublicFaqs() {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  return prisma.faqItem.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, question: true, answer: true },
  });
}

export type HomepageCampaignContent =
  | { status: "missing" | "unpublished" }
  | {
      status: "published";
      page: {
        eyebrow: string;
        title: string;
        description: string;
        body: string;
      };
    };

export async function getHomepageCampaignContent(): Promise<HomepageCampaignContent> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  const page = await prisma.publicPageContent.findUnique({
    where: { slug: "campaigns" },
    select: {
      isPublished: true,
      eyebrow: true,
      title: true,
      description: true,
      body: true,
    },
  });

  if (!page) {
    return { status: "missing" };
  }
  if (!page.isPublished) {
    return { status: "unpublished" };
  }

  return {
    status: "published",
    page: {
      eyebrow: page.eyebrow,
      title: page.title,
      description: page.description,
      body: page.body,
    },
  };
}

export async function getHomepageContent() {
  const [
    settings,
    profile,
    services,
    testimonials,
    articles,
    faqs,
    campaigns,
  ] = await Promise.all([
    getPublicSiteSettings(),
    getPublicProfile(),
    getPublicServices(),
    getPublishedTestimonials(1),
    getPublishedArticles(1, 3),
    getPublicFaqs(),
    getHomepageCampaignContent(),
  ]);

  return {
    settings,
    profile,
    campaigns,
    services,
    testimonials,
    articles: articles.items,
    faqs,
  };
}
