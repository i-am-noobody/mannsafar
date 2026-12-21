import Image from "next/image";
import { ActionLink } from "@/components/ui/ActionLink";

export function CampaignStories() {
  return (
    <section aria-labelledby="campaign-stories-heading" className="campaign-stories">
      <div className="section-container">
        <header className="campaign-stories-heading">
          <p className="eyebrow">Mannsafar community campaigns</p>
          <h2 id="campaign-stories-heading">
            Making room for the conversations that matter.
          </h2>
        </header>
        <div className="campaign-stories-list">
          <article className="campaign-story">
            <figure className="campaign-story-image">
              <Image
                alt="A woman sits before a wall covered in handwritten notes."
                height={498}
                sizes="(max-width: 700px) 90vw, 42vw"
                src="/images/campaigns/suicide-awareness-conversation.webp"
                width={585}
              />
            </figure>
            <div className="campaign-story-copy">
              <p className="eyebrow">Suicide awareness</p>
              <h3>Change the narrative on suicide.</h3>
              <p>
                Sometimes, change begins with a simple check-in or a moment of
                listening. We do not need perfect words. We can start the
                conversation.
              </p>
              <ActionLink href="/contact" variant="text">
                Start the conversation <span aria-hidden="true">↗</span>
              </ActionLink>
            </div>
          </article>
          <article className="campaign-story campaign-story-reverse">
            <div className="campaign-story-copy">
              <p className="eyebrow">Children and emotional safety</p>
              <h3>During times of crisis, children are affected too.</h3>
              <p>
                Physical safety and emotional safety both matter.
              </p>
            </div>
            <figure className="campaign-story-image">
              <Image
                alt="A subdued outdoor scene from Mannsafar’s campaign about children’s emotional safety."
                height={342}
                sizes="(max-width: 700px) 90vw, 42vw"
                src="/images/campaigns/children-emotional-safety.webp"
                width={585}
              />
            </figure>
          </article>
        </div>
      </div>
    </section>
  );
}
