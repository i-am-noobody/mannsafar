import Image from "next/image";
import { ActionLink } from "@/components/ui/ActionLink";
import type { HomepageCampaignContent } from "@/lib/content";

const DEFAULT_STORIES = [
  {
    title: "Change the narrative on suicide.",
    description:
      "Sometimes, change begins with a simple check-in or a moment of listening. We do not need perfect words. We can start the conversation.",
    image: "/images/campaigns/suicide-awareness-conversation.webp",
    imageAlt: "A woman sits before a wall covered in handwritten notes.",
  },
  {
    title: "During times of crisis, children are affected too.",
    description: "Physical safety and emotional safety both matter.",
    image: "/images/campaigns/children-emotional-safety.webp",
    imageAlt:
      "A subdued outdoor scene from Mannsafar’s campaign about children’s emotional safety.",
  },
] as const;

function parseStories(body: string) {
  return body
    .split(/\n{2,}/)
    .filter(Boolean)
    .slice(0, DEFAULT_STORIES.length)
    .map((block, index) => {
      const [title, ...descriptionLines] = block.split("\n");
      const fallback = DEFAULT_STORIES[index];
      return {
        title,
        description: descriptionLines.join(" ").trim(),
        image: fallback.image,
        imageAlt: fallback.imageAlt,
      };
    });
}

export function CampaignStories({
  content,
}: {
  content: HomepageCampaignContent;
}) {
  if (content.status === "unpublished") {
    return null;
  }

  const isDatabaseContent = content.status === "published";
  const stories = isDatabaseContent
    ? parseStories(content.page.body)
    : DEFAULT_STORIES;
  const eyebrow = isDatabaseContent
    ? content.page.eyebrow
    : "Mannsafar community campaigns";
  const title = isDatabaseContent
    ? content.page.title
    : "Making room for the conversations that matter.";
  const description = isDatabaseContent ? content.page.description : "";

  return (
    <section aria-labelledby="campaign-stories-heading" className="campaign-stories">
      <div className="section-container">
        <header className="campaign-stories-heading">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id="campaign-stories-heading">{title}</h2>
          {description && <p>{description}</p>}
        </header>
        <div className="campaign-stories-list">
          {stories.map((story, index) => (
            <article
              className={`campaign-story${index % 2 ? " campaign-story-reverse" : ""}`}
              key={`${index}-${story.title}`}
            >
              {index % 2 === 0 && (
                <figure className="campaign-story-image">
                  <Image
                    alt={story.imageAlt}
                    height={index === 0 ? 498 : 342}
                    sizes="(max-width: 700px) 90vw, 42vw"
                    src={story.image}
                    width={585}
                  />
                </figure>
              )}
              <div className="campaign-story-copy">
                <p className="eyebrow">
                  {isDatabaseContent
                    ? content.page.eyebrow
                    : index === 0
                      ? "Suicide awareness"
                      : "Children and emotional safety"}
                </p>
                <h3>{story.title}</h3>
                {story.description && <p>{story.description}</p>}
                {index === 0 && (
                  <ActionLink href="/contact" variant="text">
                    Start the conversation <span aria-hidden="true">↗</span>
                  </ActionLink>
                )}
              </div>
              {index % 2 === 1 && (
                <figure className="campaign-story-image">
                  <Image
                    alt={story.imageAlt}
                    height={342}
                    sizes="(max-width: 700px) 90vw, 42vw"
                    src={story.image}
                    width={585}
                  />
                </figure>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
