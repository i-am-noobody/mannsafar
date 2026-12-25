import type { CSSProperties, ReactNode } from "react";
import {
  isSafeImageUrl,
  type BlogContentDocument,
  type BlogContentNode,
} from "@/lib/blog-content";

type BlogContentRendererProps = {
  document: BlogContentDocument;
  imageUrls?: Record<string, string>;
};

function renderText(node: Extract<BlogContentNode, { type: "text" }>): ReactNode {
  let content: ReactNode = node.text;
  for (const mark of node.marks ?? []) {
    if (mark.type === "bold") {
      content = <strong>{content}</strong>;
    } else if (mark.type === "italic") {
      content = <em>{content}</em>;
    } else {
      content = (
        <a href={mark.attrs.href} rel="noopener noreferrer">
          {content}
        </a>
      );
    }
  }
  return content;
}

function renderNode(
  node: BlogContentNode,
  key: string,
  imageUrls: Record<string, string>,
): ReactNode {
  if (node.type === "doc") {
    return node.content.map((child, index) =>
      renderNode(child, `${key}-${index}`, imageUrls),
    );
  }
  if (node.type === "text") {
    return <span key={key}>{renderText(node)}</span>;
  }
  if (node.type === "hardBreak") {
    return <br key={key} />;
  }
  if (node.type === "paragraph") {
    const style: CSSProperties = {
      textAlign: node.attrs?.textAlign,
    };
    return (
      <p key={key} style={style}>
        {node.content?.map((child, index) =>
          renderNode(child, `${key}-${index}`, imageUrls),
        )}
      </p>
    );
  }
  if (node.type === "heading") {
    const headingTags = { 1: "h1", 2: "h2", 3: "h3" } as const;
    const Tag = headingTags[node.attrs.level];
    return (
      <Tag key={key} style={{ textAlign: node.attrs.textAlign }}>
        {node.content?.map((child, index) =>
          renderNode(child, `${key}-${index}`, imageUrls),
        )}
      </Tag>
    );
  }
  if (node.type === "blockquote") {
    return (
      <blockquote key={key}>
        {node.content.map((child, index) =>
          renderNode(child, `${key}-${index}`, imageUrls),
        )}
      </blockquote>
    );
  }
  if (node.type === "bulletList" || node.type === "orderedList") {
    const Tag = node.type === "bulletList" ? "ul" : "ol";
    return (
      <Tag key={key}>
        {node.content.map((child, index) =>
          renderNode(child, `${key}-${index}`, imageUrls),
        )}
      </Tag>
    );
  }
  if (node.type === "listItem") {
    return (
      <li key={key}>
        {node.content.map((child, index) =>
          renderNode(child, `${key}-${index}`, imageUrls),
        )}
      </li>
    );
  }
  if (node.type === "image") {
    const src = imageUrls[node.attrs.mediaAssetId] ?? node.attrs.src;
    if (!isSafeImageUrl(src)) {
      return null;
    }
    const figureStyle: CSSProperties = {
      width: `${node.attrs.width}%`,
      marginInlineStart:
        node.attrs.align === "right" ? "auto" : node.attrs.align === "center" ? "auto" : "0",
      marginInlineEnd:
        node.attrs.align === "left" ? "auto" : node.attrs.align === "center" ? "auto" : "0",
    };
    return (
      <figure className="blog-inline-image" key={key} style={figureStyle}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={node.attrs.alt}
          decoding="async"
          loading="lazy"
          src={src}
          title={node.attrs.title ?? undefined}
        />
        {node.attrs.caption && <figcaption>{node.attrs.caption}</figcaption>}
      </figure>
    );
  }
  return null;
}

export function BlogContentRenderer({
  document,
  imageUrls = {},
}: BlogContentRendererProps) {
  return (
    <div className="blog-rich-content">
      {document.content.map((node, index) =>
        renderNode(node, `block-${index}`, imageUrls),
      )}
    </div>
  );
}
