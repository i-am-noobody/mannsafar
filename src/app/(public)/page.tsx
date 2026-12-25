import { Suspense } from "react";
import { AboutPreview } from "@/components/home/AboutPreview";
import { ApproachSection } from "@/components/home/ApproachSection";
import { BookingCallout } from "@/components/home/BookingCallout";
import { CampaignStories } from "@/components/home/CampaignStories";
import { FrequentlyAskedQuestions } from "@/components/home/FrequentlyAskedQuestions";
import { HomeIntroduction } from "@/components/home/HomeIntroduction";
import { HomeServices } from "@/components/home/HomeServices";
import { HomeTestimonials } from "@/components/home/HomeTestimonials";
import { LatestArticles } from "@/components/home/LatestArticles";
import { OnlineConsultation } from "@/components/home/OnlineConsultation";
import { getHomepageContent } from "@/lib/content";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="content-loading">Loading the website…</p>}>
      <HomepageSections />
    </Suspense>
  );
}

async function HomepageSections() {
  const content = await getHomepageContent();

  if (!content.settings) {
    return (
      <section className="content-empty" role="status">
        Website information is being prepared.
      </section>
    );
  }

  return (
    <>
      <HomeIntroduction
        profile={content.profile}
        settings={content.settings}
      />
      <AboutPreview settings={content.settings} />
      <HomeServices
        services={content.services}
        settings={content.settings}
      />
      <ApproachSection settings={content.settings} />
      <CampaignStories content={content.campaigns} />
      <OnlineConsultation
        services={content.services}
        settings={content.settings}
      />
      <HomeTestimonials
        settings={content.settings}
        testimonials={content.testimonials}
      />
      <LatestArticles
        articles={content.articles}
        settings={content.settings}
      />
      <FrequentlyAskedQuestions
        faqs={content.faqs}
        settings={content.settings}
      />
      <BookingCallout settings={content.settings} />
    </>
  );
}
