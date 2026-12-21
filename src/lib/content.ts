import "server-only";
import { connection } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import type { PublicArticle } from "@/types/content";

const ARTICLE_PAGE_SIZE = 10;

export async function getPublicSiteSettings() {
  await connection();
  const prisma = getPrismaClient();
  return prisma.siteSettings.findUnique({ where: { id: "primary" } });
}

export async function getPublicProfile() {
  await connection();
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
  await connection();
  const prisma = getPrismaClient();
  return prisma.publicPageContent.findFirst({
    where: { slug, isPublished: true },
  });
}

export async function getPublicServices() {
  await connection();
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
  await connection();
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
  await connection();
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
  const [records, total] = await prisma.$transaction([
    prisma.blogPost.findMany({
      where,
      include: { category: { select: { name: true } } },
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
  await connection();
  const prisma = getPrismaClient();
  const article = await prisma.blogPost.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
    },
    include: { category: { select: { name: true } } },
  });

  if (!article || !article.publishedAt) {
    return null;
  }

  return { ...article, publishedAt: article.publishedAt };
}

export async function getPublishedTestimonials(limit = 6) {
  await connection();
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
  await connection();
  const prisma = getPrismaClient();
  return prisma.faqItem.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, question: true, answer: true },
  });
}

export async function getHomepageContent() {
  const [settings, services, testimonials, articles, faqs] = await Promise.all([
    getPublicSiteSettings(),
    getPublicServices(),
    getPublishedTestimonials(1),
    getPublishedArticles(1, 3),
    getPublicFaqs(),
  ]);

  return {
    settings,
    services,
    testimonials,
    articles: articles.items,
    faqs,
  };
}
