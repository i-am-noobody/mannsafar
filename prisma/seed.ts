import { z } from "zod";
import { hashPassword } from "../src/lib/auth/password";
import { getPrismaClient } from "../src/lib/prisma";

const adminConfig = z.object({
  ADMIN_EMAIL: z.string().email().transform((email) => email.toLowerCase()),
  ADMIN_PASSWORD: z.string().min(16).max(256),
});

const initialServices = [
  {
    slug: "individual-therapy",
    title: "Individual therapy",
    shortDescription:
      "A steady, confidential space to make sense of what is happening for you.",
    description:
      "One-to-one therapy offers time to slow down, notice what matters, and speak freely about the parts of life that may feel difficult to carry alone.",
    content:
      "A space that belongs to you\nSessions are shaped around what feels important to bring. You do not need a clear goal or a polished explanation; we can begin with what is here.\n\nWorking at your pace\nTherapy is a collaborative process. We can check in about what feels helpful, what does not, and how the work should change as your needs become clearer.",
    durationMinutes: 50,
    feeCents: 8500,
    currency: "USD",
    isActive: true,
    sortOrder: 0,
  },
  {
    slug: "support-through-change",
    title: "Support through change",
    shortDescription:
      "Thoughtful support for transitions, uncertainty, and new beginnings.",
    description:
      "Change can bring relief and grief at the same time. Therapy can offer a place to hold those mixed feelings and decide what you want to take with you into what comes next.",
    content:
      "Making room for the in-between\nA life transition can unsettle familiar routines, relationships, and ideas of who you are. There is no prescribed timetable for feeling settled again.\n\nFinding what feels possible\nWe can look gently at the choices in front of you and what support might make the next step feel more manageable.",
    durationMinutes: 50,
    feeCents: 8500,
    currency: "USD",
    isActive: true,
    sortOrder: 1,
  },
  {
    slug: "online-therapy",
    title: "Online therapy",
    shortDescription:
      "A private, unhurried conversation from a place that feels comfortable.",
    description:
      "Online sessions bring the conversation to you. With a quiet space and a reliable connection, it can be possible to meet without adding a journey to your day.",
    content:
      "A little preparation\nBefore a session, choose a place where you can speak privately and settle in. Headphones can help create a sense of space if you are not alone.\n\nKeeping the conversation human\nVideo is not the only way to be present. If the connection drops or the format does not feel right, there is room to talk about what would work better.",
    durationMinutes: 50,
    feeCents: 8500,
    currency: "USD",
    isActive: true,
    sortOrder: 2,
  },
] as const;

const initialCategories = [
  { slug: "getting-started", name: "Getting started" },
  { slug: "everyday-wellbeing", name: "Everyday wellbeing" },
  { slug: "self-understanding", name: "Self-understanding" },
] as const;

const initialFaqs = [
  {
    question: "What happens in a first session?",
    answer:
      "A first session is a chance to talk about what brought you here, ask questions, and notice how it feels to speak together. You can share only what feels comfortable.",
  },
  {
    question: "Do I need to know what I want to work on?",
    answer:
      "No. A feeling that something is not quite right is a good enough place to begin. We can find clearer words together over time.",
  },
  {
    question: "Are sessions available online?",
    answer:
      "Online therapy is one of the ways of working described here. Availability, privacy arrangements, and the meeting platform should be confirmed before scheduling.",
  },
  {
    question: "How do I know if therapy is right for me?",
    answer:
      "It is okay to have questions before deciding. A first conversation can help you explore what you are looking for and whether this feels like a suitable fit.",
  },
] as const;

const initialArticles = [
  {
    slug: "beginning-where-you-are",
    title: "Beginning where you are",
    excerpt:
      "You do not need a perfect explanation to begin exploring what has been on your mind.",
    introduction:
      "It is common to wait for the right words before reaching out. Often, the words arrive after the conversation has already begun.",
    content:
      "A beginning can be small\nYou might start with a feeling that has been hard to name, a situation you keep replaying, or simply the sense that something needs attention. None of these needs to be a complete story.\n\nYou set the pace\nThere is no prize for sharing everything at once. Trust is built in small moments, and it is okay to notice your own boundaries along the way.",
    categorySlug: "getting-started",
  },
  {
    slug: "making-space-for-rest",
    title: "Making a little space for rest",
    excerpt:
      "Rest is not something you have to earn. Small moments of pause can help you notice what you need.",
    introduction:
      "When days feel full, rest can start to look like one more thing to get right. It may help to make the idea smaller.",
    content:
      "A pause does not need to be perfect\nA few quiet breaths between tasks, stepping outside for a moment, or leaving one message until tomorrow can all create a little room. These moments are not a cure-all; they are simply a way to check in.\n\nNotice what gets in the way\nIf resting brings up guilt or unease, that response deserves curiosity rather than criticism. Sometimes there are real demands to tend to; sometimes an old expectation is asking you to keep going.",
    categorySlug: "everyday-wellbeing",
  },
  {
    slug: "a-kinder-inner-voice",
    title: "Practising a kinder inner voice",
    excerpt:
      "Noticing how you speak to yourself can be a gentle first step toward a more compassionate perspective.",
    introduction:
      "The way we talk to ourselves can become so familiar that it sounds like fact. Pausing to notice that voice can create a little distance.",
    content:
      "Start with noticing\nWhen something goes wrong, listen for the first sentence that appears in your mind. You do not have to replace it with a cheerful one. Simply noticing its tone is enough to begin.\n\nKindness can still be truthful\nA kinder inner voice does not deny what is difficult or pretend everything is fine. It makes room for accountability and care at the same time.",
    categorySlug: "self-understanding",
  },
] as const;

const initialPages = [
  {
    slug: "about",
    eyebrow: "About Mannsafar",
    title: "A good conversation can make room for something new.",
    description:
      "Therapy is not about arriving as a finished version of yourself. It is a place to bring the questions, the unfinished thoughts, and the parts you have been holding on your own.",
    body:
      "Sometimes life asks more of us than we know how to give. Sometimes nothing dramatic has happened, but something still feels out of place. Both are worth taking seriously.\n\nMannsafar is shaped around a simple belief: being met with attention, respect, and curiosity can help us understand ourselves differently. The work is collaborative; your voice and your boundaries matter throughout.\n\nNo particular story is expected here. We can begin with what feels easiest to say, and take the next part slowly.",
  },
  {
    slug: "services",
    eyebrow: "Ways of working",
    title: "Support begins with what matters to you.",
    description:
      "There is no single right reason to start therapy. These are a few ways a conversation might take shape.",
    body: "",
  },
  {
    slug: "blog",
    eyebrow: "Notes for the journey",
    title: "The journal",
    description:
      "Thoughts on emotional wellbeing, self-understanding, and making room for the life you are living.",
    body: "",
  },
  {
    slug: "testimonials",
    eyebrow: "Client reflections",
    title: "Every story belongs to the person who lived it.",
    description:
      "A therapy relationship is personal. Any words shared here will be offered freely and with clear permission.",
    body: "",
  },
  {
    slug: "contact",
    eyebrow: "A first conversation",
    title: "You can begin with a question.",
    description:
      "It is okay if you are not sure what to say. A first conversation can simply help you understand what support might feel like.",
    body:
      "You might want to ask about the approach, session format, or practical details before deciding. Those are all welcome questions.",
  },
  {
    slug: "booking",
    eyebrow: "A first step, at your pace",
    title: "Explore how booking could work.",
    description:
      "This is a private preview of the steps—not a live booking. Nothing is sent, saved, or charged.",
    body: "",
  },
  {
    slug: "privacy",
    eyebrow: "Your privacy matters",
    title: "Privacy policy",
    description:
      "A plain-language overview of how enquiries and website information are handled.",
    body: "",
  },
  {
    slug: "terms",
    eyebrow: "Using this website",
    title: "Terms and conditions",
    description:
      "Clear boundaries for using this website and the information it provides.",
    body: "",
  },
] as const;

const privacyPolicy = [
  "Information you enter",
  "If you use the contact form, your name, email address, optional phone number, message, and privacy acknowledgement are stored in the practice database so the practice owner can respond. Do not include sensitive health information. Contact messages are accessible only to an authenticated administrator.",
  "Cookies and security",
  "The administration area uses a secure, HTTP-only session cookie. This website does not intentionally set analytics or advertising cookies.",
  "External services",
  "No external booking calendar or payment processor is connected. If image uploads are enabled, uploaded images are stored with the configured Cloudinary account.",
  "Updates",
  "The practice owner should review this policy for the relevant location, retention periods, and applicable requirements before collecting real enquiries.",
].join("\n\n");

const termsAndConditions = [
  "General information only",
  "The articles and descriptions on this website are for general information. They are not therapy, diagnosis, medical advice, or a replacement for care suited to your circumstances.",
  "No therapeutic relationship or booking",
  "Using the contact form does not create a therapist-client relationship or reserve an appointment. The booking interface is a preview; it does not submit appointments or collect payments.",
  "Urgent support",
  "This website is not monitored for emergencies. If you may be in immediate danger, contact your local emergency service or a crisis support service in your area.",
  "Review before publication",
  "These terms should be reviewed for the practice’s location and applicable requirements before the site is used to provide services.",
].join("\n\n");

let activePrismaClient: ReturnType<typeof getPrismaClient> | undefined;

async function seed() {
  const parsedConfig = adminConfig.safeParse({
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  });

  if (!parsedConfig.success) {
    throw new Error(
      "Set a valid ADMIN_EMAIL and an ADMIN_PASSWORD of at least 16 characters before seeding.",
    );
  }

  const { ADMIN_EMAIL, ADMIN_PASSWORD } = parsedConfig.data;
  const passwordHash = await hashPassword(ADMIN_PASSWORD);
  const prisma = getPrismaClient();
  activePrismaClient = prisma;

  await prisma.$transaction(async (transaction) => {
    const admins = await transaction.adminUser.findMany({ take: 2 });
    const existingAdmin = admins[0];

    if (admins.length > 1) {
      throw new Error("The database already contains multiple administrator accounts.");
    }

    if (existingAdmin && existingAdmin.email !== ADMIN_EMAIL) {
      throw new Error(
        "An administrator already exists. Use that email or update the account securely.",
      );
    }

    if (!existingAdmin) {
      await transaction.adminUser.create({
        data: { email: ADMIN_EMAIL, passwordHash },
      });
    }

    await transaction.therapistProfile.upsert({
      where: { id: "primary" },
      create: {
        id: "primary",
        imageUrl: "/images/portraits/mannsafar-therapist.webp",
        imageAlt: "Portrait of the Mannsafar therapist.",
      },
      update: {},
    });

    await transaction.siteSettings.upsert({
      where: { id: "primary" },
      create: {
        id: "primary",
        siteName: "Mannsafar",
        siteDescription:
          "A thoughtful space to pause, make sense of what is happening, and listen for what you might need next.",
        currency: "USD",
        timezone: "UTC",
        depositPercent: 20,
        bookingEnabled: false,
        homeHeroEyebrow: "Mannsafar · Transforming adversities into opportunities.",
        homeHeroTitle: "You do not have to carry it all alone.",
        homeHeroDescription:
          "A thoughtful space to pause, make sense of what is happening, and listen for what you might need next.",
        homeHeroNote: "Therapy, at a pace that feels like yours.",
        homeAboutHeading:
          "You are the expert on your life. Therapy can help you hear yourself more clearly.",
        homeAboutBody:
          "Mansafar is a place for honest conversation, gentle curiosity, and the possibility of change. There is room here for uncertainty, for mixed feelings, and for taking things one step at a time.",
        homeServicesHeading: "There is no one right way to begin.",
        homeServicesBody:
          "Choose the kind of support that feels closest to what you need. We can shape the rest together.",
        homeApproachHeading: "Warmth without pressure. Honesty without judgement.",
        homeApproachBody:
          "Therapy should leave space for your own meaning—not rush you toward someone else’s idea of progress. We can stay curious, review what is helping, and adjust as we go.",
        homeTestimonialsHeading: "Trust is never borrowed from someone else.",
        homeTestimonialsBody:
          "Client stories belong to the people who lived them. Reflections appear only with clear permission and respect for privacy.",
        homeArticlesHeading: "Small thoughts to sit with.",
        homeArticlesBody:
          "Gentle notes on emotional wellbeing, self-understanding, and making room for the life you are living.",
        homeFaqHeading: "A few things you might be wondering.",
        homeFaqBody:
          "There is room for questions before, during, and after a session.",
        onlineHeading: "A quieter way to make space.",
        onlineBody:
          "Online sessions can make it easier to meet from somewhere familiar. Availability and the practical details should be confirmed directly before a real appointment is arranged.",
        bookingHeading: "A first conversation can begin with a question.",
        bookingBody:
          "Explore the steps and see an illustrative booking preview. No appointment is submitted and no payment is collected.",
        privacyPolicy,
        termsAndConditions,
      },
      update: {},
    });

    for (const service of initialServices) {
      await transaction.service.upsert({
        where: { slug: service.slug },
        create: service,
        update: {},
      });
    }

    const categoryIds = new Map<string, string>();
    for (const category of initialCategories) {
      const savedCategory = await transaction.blogCategory.upsert({
        where: { slug: category.slug },
        create: category,
        update: {},
      });
      categoryIds.set(category.slug, savedCategory.id);
    }

    for (const article of initialArticles) {
      const categoryId = categoryIds.get(article.categorySlug);
      if (!categoryId) {
        throw new Error(`Missing blog category for ${article.slug}.`);
      }

      await transaction.blogPost.upsert({
        where: { slug: article.slug },
        create: {
          slug: article.slug,
          title: article.title,
          excerpt: article.excerpt,
          introduction: article.introduction,
          content: article.content,
          categoryId,
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
        update: {},
      });
    }

    for (const faq of initialFaqs) {
      await transaction.faqItem.upsert({
        where: { question: faq.question },
        create: faq,
        update: {},
      });
    }

    for (const page of initialPages) {
      await transaction.publicPageContent.upsert({
        where: { slug: page.slug },
        create: page,
        update: {},
      });
    }
  });

  console.info("Initial administrator and public content are ready.");
}

seed()
  .catch((error: unknown) => {
    console.error("Database seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await activePrismaClient?.$disconnect();
  });
