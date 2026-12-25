import type {
  AdminResourceColumn,
  AdminResourceFilter,
  AdminResourceField,
} from "@/components/admin/resource-types";

export const profileFields = [
  { name: "displayName", label: "Display name", type: "text", maxLength: 120 },
  {
    name: "professionalTitle",
    label: "Professional title",
    type: "text",
    maxLength: 160,
    helper: "Only enter credentials or titles that have been verified.",
  },
  {
    name: "shortBio",
    label: "Short biography",
    type: "textarea",
    rows: 3,
    maxLength: 600,
  },
  {
    name: "biography",
    label: "Biography",
    type: "textarea",
    rows: 8,
    maxLength: 8000,
  },
  {
    name: "therapeuticApproach",
    label: "Therapeutic approach",
    type: "textarea",
    rows: 6,
    maxLength: 8000,
  },
  {
    name: "imageUrl",
    label: "Portrait",
    type: "image",
    helper:
      "Cloudinary uploads are optional. You can also paste an approved image URL.",
  },
  {
    name: "imageAlt",
    label: "Portrait description",
    type: "text",
    maxLength: 240,
  },
] satisfies AdminResourceField[];

export const profileColumns = [
  { key: "displayName", label: "Display name" },
  { key: "professionalTitle", label: "Professional title" },
  { key: "updatedAt", label: "Last updated", format: "date" },
] satisfies AdminResourceColumn[];

export const qualificationFields = [
  { name: "title", label: "Qualification", type: "text", required: true, maxLength: 200 },
  { name: "institution", label: "Institution", type: "text", maxLength: 200 },
  {
    name: "year",
    label: "Year",
    type: "number",
    nullable: true,
    min: 1900,
    max: 2200,
  },
  { name: "sortOrder", label: "Display order", type: "number", min: 0 },
] satisfies AdminResourceField[];

export const qualificationColumns = [
  { key: "title", label: "Qualification" },
  { key: "institution", label: "Institution" },
  { key: "year", label: "Year" },
] satisfies AdminResourceColumn[];

export const serviceFields = [
  { name: "slug", label: "URL slug", type: "text", required: true, maxLength: 80 },
  { name: "title", label: "Service name", type: "text", required: true, maxLength: 160 },
  {
    name: "shortDescription",
    label: "Short description",
    type: "textarea",
    required: true,
    rows: 3,
    maxLength: 500,
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    required: true,
    rows: 5,
    maxLength: 2000,
  },
  {
    name: "content",
    label: "Detail sections",
    type: "textarea",
    rows: 8,
    maxLength: 12000,
    helper: "Separate sections with a blank line. The first line is used as the section heading.",
  },
  { name: "durationMinutes", label: "Session length (minutes)", type: "number", min: 15, max: 240 },
  { name: "feeCents", label: "Example fee (minor currency units)", type: "number", min: 0 },
  { name: "currency", label: "Currency code", type: "text", required: true, maxLength: 3 },
  { name: "sortOrder", label: "Display order", type: "number", min: 0 },
  { name: "isActive", label: "Show on public website", type: "checkbox" },
] satisfies AdminResourceField[];

export const serviceColumns = [
  { key: "title", label: "Service" },
  { key: "durationMinutes", label: "Minutes" },
  { key: "feeCents", label: "Fee (minor units)" },
  { key: "isActive", label: "Published", format: "boolean" },
] satisfies AdminResourceColumn[];

export const serviceFilters = [
  {
    label: "Visibility",
    options: [
      { value: "active", label: "Active" },
      { value: "inactive", label: "Inactive" },
    ],
  },
] satisfies AdminResourceFilter[];

export const blogCategoryFields = [
  { name: "name", label: "Category", type: "text", required: true, maxLength: 100 },
  { name: "slug", label: "URL slug", type: "text", required: true, maxLength: 80 },
] satisfies AdminResourceField[];

export const blogCategoryColumns = [
  { key: "name", label: "Category" },
  { key: "slug", label: "Slug" },
] satisfies AdminResourceColumn[];

export const blogPostFields = [
  { name: "title", label: "Title", type: "text", required: true, maxLength: 180 },
  { name: "slug", label: "URL slug", type: "text", required: true, maxLength: 80 },
  { name: "excerpt", label: "Excerpt", type: "textarea", required: true, rows: 3, maxLength: 500 },
  { name: "introduction", label: "Introduction", type: "textarea", rows: 4, maxLength: 2000 },
  {
    name: "contentJson",
    label: "Article body",
    type: "richtext",
    helper: "Rich article content is stored as validated structured data.",
  },
  {
    name: "featuredImageId",
    label: "Featured image",
    type: "media",
    nullable: true,
    media: {
      previewKey: "featuredImage",
      altField: "featuredImageAlt",
      captionField: "featuredImageCaption",
    },
    helper: "Optional image shown on article cards and at the top of the article.",
  },
  { name: "featuredImageAlt", label: "Featured image alternative text", type: "text", maxLength: 500 },
  { name: "featuredImageCaption", label: "Featured image caption", type: "text", maxLength: 500 },
  {
    name: "categoryId",
    label: "Category",
    type: "select",
    nullable: true,
    optionsEndpoint: "blog-categories",
    optionLabel: "name",
  },
  {
    name: "status",
    label: "Publication status",
    type: "select",
    required: true,
    options: [
      { value: "DRAFT", label: "Draft" },
      { value: "PUBLISHED", label: "Published" },
    ],
  },
] satisfies AdminResourceField[];

export const blogPostColumns = [
  { key: "title", label: "Article" },
  { key: "category.name", label: "Category" },
  { key: "status", label: "Status" },
  { key: "publishedAt", label: "Published", format: "date" },
] satisfies AdminResourceColumn[];

export const blogPostFilters = [
  {
    label: "Publication",
    options: [
      { value: "DRAFT", label: "Draft" },
      { value: "PUBLISHED", label: "Published" },
    ],
  },
] satisfies AdminResourceFilter[];

export const testimonialFields = [
  { name: "quote", label: "Client reflection", type: "textarea", required: true, rows: 6, maxLength: 3000 },
  { name: "attribution", label: "Attribution", type: "text", maxLength: 160 },
  {
    name: "consentStatus",
    label: "Consent status",
    type: "select",
    required: true,
    options: [
      { value: "PENDING", label: "Pending" },
      { value: "GRANTED", label: "Granted" },
      { value: "REVOKED", label: "Revoked" },
    ],
  },
  { name: "isPublished", label: "Publish on public website", type: "checkbox" },
  { name: "sortOrder", label: "Display order", type: "number", min: 0 },
  {
    name: "serviceId",
    label: "Related service",
    type: "select",
    nullable: true,
    optionsEndpoint: "services",
    optionLabel: "title",
  },
] satisfies AdminResourceField[];

export const testimonialColumns = [
  { key: "quote", label: "Reflection" },
  { key: "consentStatus", label: "Consent" },
  { key: "isPublished", label: "Published", format: "boolean" },
] satisfies AdminResourceColumn[];

export const testimonialFilters = [
  {
    label: "Consent / publication",
    options: [
      { value: "PENDING", label: "Consent pending" },
      { value: "GRANTED", label: "Consent granted" },
      { value: "REVOKED", label: "Consent revoked" },
      { value: "published", label: "Published with consent" },
    ],
  },
] satisfies AdminResourceFilter[];

export const contactMessageFields = [
  { name: "name", label: "Name", type: "text", required: true, maxLength: 120 },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 254 },
  { name: "phone", label: "Phone", type: "text", maxLength: 40 },
  { name: "message", label: "Message", type: "textarea", required: true, rows: 6, maxLength: 4000 },
  { name: "privacyConsent", label: "Privacy acknowledgement recorded", type: "checkbox" },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: [
      { value: "NEW", label: "New" },
      { value: "READ", label: "Read" },
      { value: "REPLIED", label: "Replied" },
      { value: "ARCHIVED", label: "Archived" },
    ],
  },
] satisfies AdminResourceField[];

export const contactMessageColumns = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "status", label: "Status" },
  { key: "createdAt", label: "Received", format: "date" },
] satisfies AdminResourceColumn[];

export const contactMessageFilters = [
  {
    label: "Message status",
    options: [
      { value: "NEW", label: "New" },
      { value: "READ", label: "Read" },
      { value: "REPLIED", label: "Replied" },
      { value: "ARCHIVED", label: "Archived" },
    ],
  },
] satisfies AdminResourceFilter[];

export const availabilityRuleFields = [
  {
    name: "weekday",
    label: "Weekday",
    type: "select",
    required: true,
    valueType: "number",
    options: [
      { value: "0", label: "Sunday" },
      { value: "1", label: "Monday" },
      { value: "2", label: "Tuesday" },
      { value: "3", label: "Wednesday" },
      { value: "4", label: "Thursday" },
      { value: "5", label: "Friday" },
      { value: "6", label: "Saturday" },
    ],
  },
  { name: "startTime", label: "Start time", type: "time", required: true },
  { name: "endTime", label: "End time", type: "time", required: true },
  { name: "slotDurationMinutes", label: "Session length (minutes)", type: "number", min: 15, max: 240 },
  { name: "timezone", label: "IANA timezone", type: "text", required: true, maxLength: 100 },
  {
    name: "serviceId",
    label: "Service",
    type: "select",
    nullable: true,
    optionsEndpoint: "services",
    optionLabel: "title",
  },
  { name: "isActive", label: "Rule is active", type: "checkbox" },
] satisfies AdminResourceField[];

export const availabilityRuleColumns = [
  { key: "weekday", label: "Weekday", format: "weekday" },
  { key: "startTime", label: "From" },
  { key: "endTime", label: "Until" },
  { key: "service.title", label: "Service" },
  { key: "isActive", label: "Active", format: "boolean" },
] satisfies AdminResourceColumn[];

export const availabilityRuleFilters = [
  {
    label: "Rule status",
    options: [
      { value: "active", label: "Active" },
      { value: "inactive", label: "Inactive" },
    ],
  },
] satisfies AdminResourceFilter[];

export const availabilityExceptionFields = [
  { name: "date", label: "Date", type: "date", required: true },
  {
    name: "type",
    label: "Exception",
    type: "select",
    required: true,
    options: [
      { value: "BLOCKED", label: "Blocked" },
      { value: "AVAILABLE", label: "Available override" },
    ],
  },
  { name: "startTime", label: "Start time (optional)", type: "time", nullable: true },
  { name: "endTime", label: "End time (optional)", type: "time", nullable: true },
  { name: "reason", label: "Reason", type: "text", maxLength: 500 },
  {
    name: "serviceId",
    label: "Service",
    type: "select",
    nullable: true,
    optionsEndpoint: "services",
    optionLabel: "title",
  },
] satisfies AdminResourceField[];

export const availabilityExceptionColumns = [
  { key: "date", label: "Date", format: "date" },
  { key: "type", label: "Type" },
  { key: "startTime", label: "From" },
  { key: "endTime", label: "Until" },
  { key: "reason", label: "Reason" },
] satisfies AdminResourceColumn[];

export const availabilityExceptionFilters = [
  {
    label: "Exception type",
    options: [
      { value: "BLOCKED", label: "Blocked" },
      { value: "AVAILABLE", label: "Available override" },
    ],
  },
] satisfies AdminResourceFilter[];

export const pageFields = [
  { name: "slug", label: "Page key", type: "text", required: true, maxLength: 80 },
  { name: "eyebrow", label: "Eyebrow", type: "text", maxLength: 180 },
  { name: "title", label: "Title", type: "text", required: true, maxLength: 240 },
  { name: "description", label: "Description", type: "textarea", rows: 4, maxLength: 1200 },
  {
    name: "body",
    label: "Page copy",
    type: "textarea",
    rows: 10,
    maxLength: 20000,
    helper: "For homepage campaigns, separate each story with a blank line and put its heading on the first line.",
  },
  { name: "isPublished", label: "Published", type: "checkbox" },
] satisfies AdminResourceField[];

export const pageColumns = [
  { key: "title", label: "Page" },
  { key: "slug", label: "Key" },
  { key: "isPublished", label: "Published", format: "boolean" },
  { key: "updatedAt", label: "Last updated", format: "date" },
] satisfies AdminResourceColumn[];

export const pageFilters = [
  {
    label: "Publication",
    options: [
      { value: "published", label: "Published" },
      { value: "unpublished", label: "Unpublished" },
    ],
  },
] satisfies AdminResourceFilter[];

export const faqFields = [
  { name: "question", label: "Question", type: "text", required: true, maxLength: 500 },
  { name: "answer", label: "Answer", type: "textarea", required: true, rows: 5, maxLength: 4000 },
  { name: "sortOrder", label: "Display order", type: "number", min: 0 },
  { name: "isActive", label: "Show on public website", type: "checkbox" },
] satisfies AdminResourceField[];

export const faqColumns = [
  { key: "question", label: "Question" },
  { key: "isActive", label: "Active", format: "boolean" },
  { key: "sortOrder", label: "Order" },
] satisfies AdminResourceColumn[];

export const faqFilters = [
  {
    label: "Visibility",
    options: [
      { value: "active", label: "Active" },
      { value: "inactive", label: "Inactive" },
    ],
  },
] satisfies AdminResourceFilter[];

export const settingsFields = [
  { name: "siteName", label: "Website name", type: "text", required: true, maxLength: 120 },
  { name: "siteDescription", label: "Website description", type: "textarea", rows: 3, maxLength: 600 },
  { name: "contactEmail", label: "Public contact email", type: "email", maxLength: 254 },
  { name: "contactPhone", label: "Public contact phone", type: "text", maxLength: 50 },
  { name: "contactAddress", label: "Public address", type: "textarea", rows: 2, maxLength: 300 },
  { name: "currency", label: "Default currency code", type: "text", required: true, maxLength: 3 },
  { name: "timezone", label: "Practice timezone", type: "text", required: true, maxLength: 100 },
  { name: "depositPercent", label: "Illustrative deposit percent", type: "number", min: 0, max: 100 },
  {
    name: "bookingEnabled",
    label: "Show booking preview",
    type: "checkbox",
    helper: "Controls whether booking preview links are shown. No calendar or payment integration is connected.",
  },
  { name: "homeHeroEyebrow", label: "Home hero eyebrow", type: "text", maxLength: 180 },
  { name: "homeHeroTitle", label: "Home hero title", type: "textarea", rows: 2, maxLength: 300 },
  { name: "homeHeroDescription", label: "Home hero description", type: "textarea", rows: 4, maxLength: 1200 },
  { name: "homeHeroNote", label: "Home hero note", type: "text", maxLength: 300 },
  { name: "homeAboutHeading", label: "Home introduction heading", type: "textarea", rows: 2, maxLength: 300 },
  { name: "homeAboutBody", label: "Home introduction copy", type: "textarea", rows: 4, maxLength: 2000 },
  { name: "homeServicesHeading", label: "Home services heading", type: "text", maxLength: 300 },
  { name: "homeServicesBody", label: "Home services introduction", type: "textarea", rows: 3, maxLength: 2000 },
  { name: "homeApproachHeading", label: "Home approach heading", type: "text", maxLength: 300 },
  { name: "homeApproachBody", label: "Home approach copy", type: "textarea", rows: 4, maxLength: 2000 },
  { name: "homeTestimonialsHeading", label: "Home testimonials heading", type: "text", maxLength: 300 },
  { name: "homeTestimonialsBody", label: "Home testimonials introduction", type: "textarea", rows: 3, maxLength: 2000 },
  { name: "homeArticlesHeading", label: "Home journal heading", type: "text", maxLength: 300 },
  { name: "homeArticlesBody", label: "Home journal introduction", type: "textarea", rows: 3, maxLength: 2000 },
  { name: "homeFaqHeading", label: "Home FAQ heading", type: "text", maxLength: 300 },
  { name: "homeFaqBody", label: "Home FAQ introduction", type: "textarea", rows: 3, maxLength: 2000 },
  { name: "onlineHeading", label: "Online sessions heading", type: "text", maxLength: 300 },
  { name: "onlineBody", label: "Online sessions copy", type: "textarea", rows: 4, maxLength: 2000 },
  { name: "bookingHeading", label: "Booking callout heading", type: "text", maxLength: 300 },
  { name: "bookingBody", label: "Booking callout copy", type: "textarea", rows: 3, maxLength: 2000 },
  { name: "privacyPolicy", label: "Privacy policy copy", type: "textarea", rows: 12, maxLength: 20000 },
  { name: "termsAndConditions", label: "Terms and conditions copy", type: "textarea", rows: 12, maxLength: 20000 },
] satisfies AdminResourceField[];

export const settingsColumns = [
  { key: "siteName", label: "Website" },
  { key: "contactEmail", label: "Contact email" },
  { key: "updatedAt", label: "Last updated", format: "date" },
] satisfies AdminResourceColumn[];
