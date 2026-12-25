import { z } from "zod";

export type BlogTextAlign = "left" | "center" | "right" | "justify";

export type BlogContentMark =
  | { type: "bold" }
  | { type: "italic" }
  | { type: "link"; attrs: { href: string } };

type BlogTextNode = {
  type: "text";
  text: string;
  marks?: BlogContentMark[];
};

type BlogBlockNode =
  | {
      type: "paragraph";
      attrs?: { textAlign?: BlogTextAlign };
      content?: BlogContentNode[];
    }
  | {
      type: "heading";
      attrs: { level: 1 | 2 | 3; textAlign?: BlogTextAlign };
      content?: BlogContentNode[];
    }
  | { type: "blockquote" | "bulletList" | "orderedList" | "listItem"; content: BlogContentNode[] }
  | { type: "image"; attrs: BlogImageAttributes };

export type BlogImageAttributes = {
  src: string;
  alt: string;
  title?: string | null;
  caption: string;
  width: number;
  align: "left" | "center" | "right";
  mediaAssetId: string;
  nodeId: string;
};

export type BlogContentNode =
  | { type: "doc"; content: BlogContentNode[] }
  | BlogTextNode
  | { type: "hardBreak" }
  | BlogBlockNode;

export type BlogContentDocument = Extract<BlogContentNode, { type: "doc" }>;

const MAX_NODES = 2000;
const MAX_DEPTH = 20;
const MAX_TEXT_LENGTH = 50_000;

export class BlogContentError extends Error {
  constructor() {
    super("The article contains unsupported or invalid content.");
    this.name = "BlogContentError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isSafeLinkUrl(value: string): boolean {
  const href = value.trim();
  if (!href || /[\u0000-\u001f\\]/.test(href)) {
    return false;
  }
  if (href.startsWith("#")) {
    return true;
  }
  if (href.startsWith("/")) {
    return !href.startsWith("//") && !href.split("/").includes("..");
  }

  try {
    const url = new URL(href);
    return ["https:", "http:", "mailto:", "tel:"].includes(url.protocol);
  } catch (error) {
    if (error instanceof TypeError) {
      return false;
    }
    throw error;
  }
}

export function isSafeImageUrl(value: string): boolean {
  const src = value.trim();
  if (!src || /[\u0000-\u001f\\]/.test(src)) {
    return false;
  }
  if (src.startsWith("/")) {
    return !src.startsWith("//") && !src.split("/").includes("..");
  }

  try {
    const url = new URL(src);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch (error) {
    if (error instanceof TypeError) {
      return false;
    }
    throw error;
  }
}

function normalizeTextAlign(value: unknown): BlogTextAlign | undefined {
  return value === "left" ||
    value === "center" ||
    value === "right" ||
    value === "justify"
    ? value
    : undefined;
}

function normalizeMarks(value: unknown): BlogContentMark[] | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (!Array.isArray(value) || value.length > 5) {
    throw new BlogContentError();
  }

  const marks: BlogContentMark[] = [];
  for (const mark of value) {
    if (!isRecord(mark) || typeof mark.type !== "string") {
      throw new BlogContentError();
    }
    if (mark.type === "bold" || mark.type === "italic") {
      marks.push({ type: mark.type });
      continue;
    }
    if (
      mark.type === "link" &&
      isRecord(mark.attrs) &&
      typeof mark.attrs.href === "string" &&
      mark.attrs.href.length <= 2048 &&
      isSafeLinkUrl(mark.attrs.href)
    ) {
      marks.push({ type: "link", attrs: { href: mark.attrs.href.trim() } });
      continue;
    }
    throw new BlogContentError();
  }
  return marks;
}

type NormalizeState = {
  nodes: number;
  textLength: number;
};

function normalizeNode(
  value: unknown,
  state: NormalizeState,
  depth: number,
  parent: "doc" | "block" | "inline" | "list",
): BlogContentNode {
  state.nodes += 1;
  if (state.nodes > MAX_NODES || depth > MAX_DEPTH || !isRecord(value)) {
    throw new BlogContentError();
  }

  switch (value.type) {
    case "doc": {
      if (parent !== "doc" || !Array.isArray(value.content)) {
        throw new BlogContentError();
      }
      return {
        type: "doc",
        content: value.content.map((node) =>
          normalizeNode(node, state, depth + 1, "block"),
        ),
      };
    }
    case "text": {
      if (
        parent !== "inline" ||
        typeof value.text !== "string" ||
        value.text.length > MAX_TEXT_LENGTH
      ) {
        throw new BlogContentError();
      }
      state.textLength += value.text.length;
      if (state.textLength > MAX_TEXT_LENGTH) {
        throw new BlogContentError();
      }
      const marks = normalizeMarks(value.marks);
      return marks?.length
        ? { type: "text", text: value.text, marks }
        : { type: "text", text: value.text };
    }
    case "hardBreak": {
      if (parent !== "inline") {
        throw new BlogContentError();
      }
      return { type: "hardBreak" };
    }
    case "paragraph":
    case "heading": {
      if (parent !== "block" && parent !== "list") {
        throw new BlogContentError();
      }
      const attrs = isRecord(value.attrs) ? value.attrs : {};
      const content = Array.isArray(value.content)
        ? value.content.map((node) =>
            normalizeNode(node, state, depth + 1, "inline"),
          )
        : [];
      const textAlign = normalizeTextAlign(attrs.textAlign);
      if (value.type === "paragraph") {
        return {
          type: "paragraph",
          ...(textAlign ? { attrs: { textAlign } } : {}),
          content,
        };
      }
      if (attrs.level !== 1 && attrs.level !== 2 && attrs.level !== 3) {
        throw new BlogContentError();
      }
      return {
        type: "heading",
        attrs: {
          level: attrs.level,
          ...(textAlign ? { textAlign } : {}),
        },
        content,
      };
    }
    case "blockquote": {
      if (
        (parent !== "block" && parent !== "list") ||
        !Array.isArray(value.content)
      ) {
        throw new BlogContentError();
      }
      return {
        type: "blockquote",
        content: value.content.map((node) =>
          normalizeNode(node, state, depth + 1, "block"),
        ),
      };
    }
    case "bulletList":
    case "orderedList": {
      if (
        (parent !== "block" && parent !== "list") ||
        !Array.isArray(value.content)
      ) {
        throw new BlogContentError();
      }
      return {
        type: value.type,
        content: value.content.map((node) =>
          normalizeNode(node, state, depth + 1, "list"),
        ),
      };
    }
    case "listItem": {
      if (parent !== "list" || !Array.isArray(value.content)) {
        throw new BlogContentError();
      }
      return {
        type: "listItem",
        content: value.content.map((node) =>
          normalizeNode(node, state, depth + 1, "list"),
        ),
      };
    }
    case "image": {
      if (parent !== "block" || !isRecord(value.attrs)) {
        throw new BlogContentError();
      }
      const attrs = value.attrs;
      if (
        typeof attrs.src !== "string" ||
        !isSafeImageUrl(attrs.src) ||
        typeof attrs.alt !== "string" ||
        attrs.alt.length > 500 ||
        typeof attrs.caption !== "string" ||
        attrs.caption.length > 500 ||
        typeof attrs.width !== "number" ||
        !Number.isInteger(attrs.width) ||
        attrs.width < 20 ||
        attrs.width > 100 ||
        (attrs.align !== "left" &&
          attrs.align !== "center" &&
          attrs.align !== "right") ||
        typeof attrs.mediaAssetId !== "string" ||
        !z.uuid().safeParse(attrs.mediaAssetId).success ||
        typeof attrs.nodeId !== "string" ||
        !z.uuid().safeParse(attrs.nodeId).success
      ) {
        throw new BlogContentError();
      }
      const title =
        typeof attrs.title === "string" && attrs.title.length <= 500
          ? attrs.title
          : null;
      return {
        type: "image",
        attrs: {
          src: attrs.src.trim(),
          alt: attrs.alt,
          title,
          caption: attrs.caption,
          width: attrs.width,
          align: attrs.align,
          mediaAssetId: attrs.mediaAssetId,
          nodeId: attrs.nodeId,
        },
      };
    }
    default:
      throw new BlogContentError();
  }
}

export function normalizeBlogContentDocument(
  value: unknown,
): BlogContentDocument {
  const normalized = normalizeNode(value, { nodes: 0, textLength: 0 }, 0, "doc");
  if (normalized.type !== "doc") {
    throw new BlogContentError();
  }
  const imageNodeIds = new Set<string>();
  const ensureUniqueNodeIds = (node: BlogContentNode): BlogContentNode => {
    if (node.type === "image") {
      const nodeId = imageNodeIds.has(node.attrs.nodeId)
        ? crypto.randomUUID()
        : node.attrs.nodeId;
      imageNodeIds.add(nodeId);
      return { ...node, attrs: { ...node.attrs, nodeId } };
    }
    if ("content" in node) {
      return {
        ...node,
        content: node.content?.map(ensureUniqueNodeIds) ?? [],
      };
    }
    return node;
  };
  return {
    type: "doc",
    content: normalized.content.map(ensureUniqueNodeIds),
  };
}

export const blogContentDocumentSchema = z.unknown().transform((value, context) => {
  try {
    return normalizeBlogContentDocument(value);
  } catch (error) {
    if (error instanceof BlogContentError) {
      context.addIssue({ code: "custom", message: error.message });
      return z.NEVER;
    }
    throw error;
  }
});

export function emptyBlogContentDocument(): BlogContentDocument {
  return { type: "doc", content: [{ type: "paragraph", content: [] }] };
}

export function legacyBlogTextToDocument(text: string): BlogContentDocument {
  const sections = text
    .split(/\n{2,}/)
    .map((section) => section.trim())
    .filter(Boolean);
  const content: BlogContentNode[] = [];

  for (const section of sections) {
    const [heading, ...paragraphLines] = section.split(/\r?\n/);
    if (heading) {
      content.push({
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: heading.trim() }],
      });
    }
    const paragraph = paragraphLines.join(" ").trim();
    if (paragraph) {
      content.push({
        type: "paragraph",
        content: [{ type: "text", text: paragraph }],
      });
    }
  }

  return content.length ? { type: "doc", content } : emptyBlogContentDocument();
}

export function readBlogContentDocument(
  structuredContent: unknown,
  legacyContent: string,
): BlogContentDocument {
  if (structuredContent !== null && structuredContent !== undefined) {
    try {
      return normalizeBlogContentDocument(structuredContent);
    } catch (error) {
      if (!(error instanceof BlogContentError)) {
        throw error;
      }
    }
  }
  return legacyBlogTextToDocument(legacyContent);
}

export function getInlineImageReferences(
  document: BlogContentDocument,
): Array<{ nodeId: string; mediaAssetId: string }> {
  const references: Array<{ nodeId: string; mediaAssetId: string }> = [];
  const visit = (node: BlogContentNode) => {
    if (node.type === "image") {
      references.push({
        nodeId: node.attrs.nodeId,
        mediaAssetId: node.attrs.mediaAssetId,
      });
    }
    if ("content" in node) {
      node.content?.forEach(visit);
    }
  };
  document.content.forEach(visit);
  return references;
}

export function replaceInlineImageUrls(
  document: BlogContentDocument,
  urls: ReadonlyMap<string, string>,
): BlogContentDocument {
  const replace = (node: BlogContentNode): BlogContentNode => {
    if (node.type === "image") {
      const url = urls.get(node.attrs.mediaAssetId);
      if (!url || !isSafeImageUrl(url)) {
        throw new BlogContentError();
      }
      return { ...node, attrs: { ...node.attrs, src: url } };
    }
    if ("content" in node) {
      return { ...node, content: node.content?.map(replace) ?? [] };
    }
    return node;
  };
  return {
    type: "doc",
    content: document.content.map(replace),
  };
}
