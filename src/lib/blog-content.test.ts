import assert from "node:assert/strict";
import test from "node:test";
import {
  BlogContentError,
  getInlineImageReferences,
  legacyBlogTextToDocument,
  normalizeBlogContentDocument,
  readBlogContentDocument,
  replaceInlineImageUrls,
} from "@/lib/blog-content";

const mediaAssetId = "9a7f8e6d-5c4b-3a21-9f8e-7d6c5b4a3210";
const imageNodeId = "1a2b3c4d-5e6f-4789-8a0b-1c2d3e4f5a6b";

function imageNode(nodeId = imageNodeId) {
  return {
    type: "image",
    attrs: {
      src: "https://images.example.test/photo.jpg",
      alt: "A landscape",
      caption: "At the coast",
      width: 75,
      align: "center",
      mediaAssetId,
      nodeId,
    },
  };
}

test("legacy text remains available as structured headings and paragraphs", () => {
  const document = legacyBlogTextToDocument(
    "Opening\nFirst paragraph.\n\nAnother section\nSecond paragraph.",
  );

  assert.deepEqual(
    document.content.map((node) =>
      node.type === "heading" || node.type === "paragraph"
        ? `${node.type}:${node.content?.[0]?.type === "text" ? node.content[0].text : ""}`
        : node.type,
    ),
    [
      "heading:Opening",
      "paragraph:First paragraph.",
      "heading:Another section",
      "paragraph:Second paragraph.",
    ],
  );
  assert.equal(readBlogContentDocument(null, "Legacy body").content.length, 1);
});

test("normalization rejects unsafe links and image URLs", () => {
  assert.throws(
    () =>
      normalizeBlogContentDocument({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "bad link",
                marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
              },
            ],
          },
        ],
      }),
    BlogContentError,
  );

  assert.throws(
    () =>
      normalizeBlogContentDocument({
        type: "doc",
        content: [
          {
            ...imageNode(),
            attrs: {
              ...imageNode().attrs,
              src: "javascript:alert(1)",
            },
          },
        ],
      }),
    BlogContentError,
  );
});

test("inline image references use unique node IDs and current asset URLs", () => {
  const document = normalizeBlogContentDocument({
    type: "doc",
    content: [imageNode(), imageNode()],
  });
  const references = getInlineImageReferences(document);

  assert.equal(references.length, 2);
  assert.notEqual(references[0].nodeId, references[1].nodeId);
  assert.deepEqual(
    references.map((reference) => reference.mediaAssetId),
    [mediaAssetId, mediaAssetId],
  );

  const updated = replaceInlineImageUrls(
    document,
    new Map([[mediaAssetId, "https://cdn.example.test/current.jpg"]]),
  );
  assert.equal(
    updated.content[0].type === "image" ? updated.content[0].attrs.src : "",
    "https://cdn.example.test/current.jpg",
  );
});

test("invalid structured content safely falls back to legacy text", () => {
  const document = readBlogContentDocument(
    { type: "doc", content: [{ type: "script", content: [] }] },
    "Legacy article",
  );

  assert.equal(document.content[0]?.type, "heading");
});
