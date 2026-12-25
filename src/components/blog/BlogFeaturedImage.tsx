import { isSafeImageUrl } from "@/lib/blog-content";

type BlogFeaturedImageProps = {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  priority?: boolean;
};

export function BlogFeaturedImage({
  src,
  alt,
  caption = "",
  className = "",
  priority = false,
}: BlogFeaturedImageProps) {
  if (!isSafeImageUrl(src)) {
    return null;
  }
  return (
    <figure className={`blog-featured-image ${className}`.trim()}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={alt}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        loading={priority ? "eager" : "lazy"}
        src={src}
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
