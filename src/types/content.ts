import type {
  BlogCategory,
  BlogPost,
  FaqItem,
  MediaAsset,
  PublicPageContent,
  Service,
  SiteSettings,
  Testimonial,
  TherapistProfile,
  TherapistQualification,
} from "@prisma/client";

export type NavigationItem = {
  label: string;
  href: `/${string}` | "/";
};

export type PublicService = Pick<
  Service,
  | "id"
  | "slug"
  | "title"
  | "shortDescription"
  | "description"
  | "content"
  | "durationMinutes"
  | "feeCents"
  | "currency"
>;

export type PublicPage = Pick<
  PublicPageContent,
  "slug" | "eyebrow" | "title" | "description" | "body"
>;

export type PublicArticle = Omit<
  Pick<
    BlogPost,
    | "id"
    | "slug"
    | "title"
    | "excerpt"
    | "introduction"
    | "content"
    | "featuredImageAlt"
    | "featuredImageCaption"
  >,
  never
> & {
  publishedAt: Date;
  category: Pick<BlogCategory, "name"> | null;
  featuredImage: Pick<
    MediaAsset,
    "id" | "url" | "altText" | "caption" | "width" | "height" | "format"
  > | null;
  inlineImages?: Array<{
    nodeId: string;
    mediaAsset: Pick<
      MediaAsset,
      "id" | "url" | "altText" | "caption" | "width" | "height" | "format"
    >;
  }>;
};

export type PublicTestimonial = Pick<
  Testimonial,
  "id" | "quote" | "attribution"
> & {
  service: Pick<Service, "title"> | null;
};

export type PublicFaq = Pick<FaqItem, "id" | "question" | "answer">;

export type PublicSettings = Pick<
  SiteSettings,
  | "siteName"
  | "siteDescription"
  | "contactEmail"
  | "contactPhone"
  | "contactAddress"
  | "currency"
  | "timezone"
  | "depositPercent"
  | "bookingEnabled"
  | "homeHeroEyebrow"
  | "homeHeroTitle"
  | "homeHeroDescription"
  | "homeHeroNote"
  | "homeAboutHeading"
  | "homeAboutBody"
  | "homeServicesHeading"
  | "homeServicesBody"
  | "homeApproachHeading"
  | "homeApproachBody"
  | "homeTestimonialsHeading"
  | "homeTestimonialsBody"
  | "homeArticlesHeading"
  | "homeArticlesBody"
  | "homeFaqHeading"
  | "homeFaqBody"
  | "onlineHeading"
  | "onlineBody"
  | "bookingHeading"
  | "bookingBody"
  | "privacyPolicy"
  | "termsAndConditions"
>;

export type PublicProfile = Pick<
  TherapistProfile,
  | "displayName"
  | "professionalTitle"
  | "shortBio"
  | "biography"
  | "therapeuticApproach"
  | "imageUrl"
  | "imageAlt"
> & {
  qualifications: Array<
    Pick<TherapistQualification, "id" | "title" | "institution" | "year">
  >;
};
