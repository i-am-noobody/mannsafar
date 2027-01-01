import "server-only";
import {
  cacheLife,
  cacheTag,
  revalidatePath,
  revalidateTag,
} from "next/cache";
import { getPrismaClient } from "@/lib/prisma";
import type { PublicArticle, PublicPage } from "@/types/content";

const ARTICLE_PAGE_SIZE = 10;
export const PUBLIC_CONTENT_CACHE_TAG = "public-content";

const PUBLIC_PAGE_FALLBACKS: Record<string, PublicPage> = {
  about: {
    slug: "about",
    eyebrow: "About Mannsafar",
    title: "A good conversation can make room for something new.",
    description:
      "Therapy is not about arriving as a finished version of yourself. It is a place to bring the questions, the unfinished thoughts, and the parts you have been holding on your own.",
    body:
      "Sometimes life asks more of us than we know how to give. Sometimes nothing dramatic has happened, but something still feels out of place. Both are worth taking seriously.\n\nMannsafar is shaped around a simple belief: being met with attention, respect, and curiosity can help us understand ourselves differently. The work is collaborative; your voice and your boundaries matter throughout.\n\nNo particular story is expected here. We can begin with what feels easiest to say, and take the next part slowly.",
  },
  services: {
    slug: "services",
    eyebrow: "Ways of working",
    title: "Support begins with what matters to you.",
    description:
      "There is no single right reason to start therapy. These are a few ways a conversation might take shape.",
    body: "",
  },
  blog: {
    slug: "blog",
    eyebrow: "Notes for the journey",
    title: "The journal",
    description:
      "Thoughts on emotional wellbeing, self-understanding, and making room for the life you are living.",
    body: "",
  },
  testimonials: {
    slug: "testimonials",
    eyebrow: "Client reflections",
    title: "Every story belongs to the person who lived it.",
    description:
      "A therapy relationship is personal. Any words shared here will be offered freely and with clear permission.",
    body: "",
  },
  contact: {
    slug: "contact",
    eyebrow: "A first conversation",
    title: "You can begin with a question.",
    description:
      "It is okay if you are not sure what to say. A first conversation can simply help you understand what support might feel like.",
    body:
      "You might want to ask about the approach, session format, or practical details before deciding. Those are all welcome questions.",
  },
  booking: {
    slug: "booking",
    eyebrow: "A first step, at your pace",
    title: "Explore how booking could work.",
    description:
      "This is a private preview of the steps—not a live booking. Nothing is sent, saved, or charged.",
    body: "",
  },
  privacy: {
    slug: "privacy",
    eyebrow: "Your privacy matters",
    title: "Privacy policy",
    description:
      "A plain-language overview of how enquiries and website information are handled.",
    body: "",
  },
  terms: {
    slug: "terms",
    eyebrow: "Using this website",
    title: "Terms and conditions",
    description:
      "Clear boundaries for using this website and the information it provides.",
    body: "",
  },
};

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

export async function getPublicPage(slug: keyof typeof PUBLIC_PAGE_FALLBACKS): Promise<PublicPage> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_CACHE_TAG);

  const prisma = getPrismaClient();
  const page = await prisma.publicPageContent.findFirst({
    where: { slug, isPublished: true },
  });
  return page ?? PUBLIC_PAGE_FALLBACKS[slug];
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
