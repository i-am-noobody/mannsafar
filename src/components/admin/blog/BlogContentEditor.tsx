"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { EditorContent, NodeViewWrapper, ReactNodeViewRenderer, useEditor } from "@tiptap/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { BlogContentRenderer } from "@/components/blog/BlogContentRenderer";
import { MediaPicker } from "@/components/admin/media/MediaPicker";
import {
  emptyBlogContentDocument,
  isSafeLinkUrl,
  readBlogContentDocument,
  type BlogImageAttributes,
} from "@/lib/blog-content";
import type { MediaAssetSummary } from "@/lib/media/contracts";

type BlogContentEditorProps = {
  value: string;
  onChange: (value: string) => void;
};

function documentFromValue(value: string) {
  try {
    return readBlogContentDocument(JSON.parse(value), "");
  } catch {
    return readBlogContentDocument(null, value);
  }
}

function BlogImageNodeView({
  node,
  selected,
}: {
  node: { attrs: Record<string, unknown> };
  selected: boolean;
}) {
  const src = typeof node.attrs.src === "string" ? node.attrs.src : "";
  const alt = typeof node.attrs.alt === "string" ? node.attrs.alt : "";
  const caption =
    typeof node.attrs.caption === "string" ? node.attrs.caption : "";
  const width =
    typeof node.attrs.width === "number" ? node.attrs.width : 100;
  const align =
    node.attrs.align === "left" ||
    node.attrs.align === "right" ||
    node.attrs.align === "center"
      ? node.attrs.align
      : "center";

  return (
    <NodeViewWrapper
      as="figure"
      className={`blog-editor-image${selected ? " is-selected" : ""}`}
      contentEditable={false}
      style={{
        width: `${width}%`,
        marginInlineStart:
          align === "right" ? "auto" : align === "center" ? "auto" : "0",
        marginInlineEnd:
          align === "left" ? "auto" : align === "center" ? "auto" : "0",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt={alt} src={src} title={typeof node.attrs.title === "string" ? node.attrs.title : undefined} />
      {caption && <figcaption>{caption}</figcaption>}
    </NodeViewWrapper>
  );
}

const BlogImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      mediaAssetId: { default: null },
      nodeId: { default: null },
      caption: { default: "" },
      width: { default: 100 },
      align: { default: "center" },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(BlogImageNodeView);
  },
}).configure({
  allowBase64: false,
  inline: false,
});

function selectedImageAttributes(
  editor: TiptapEditor,
): BlogImageAttributes | null {
  if (!editor.isActive("image")) {
    return null;
  }
  const attrs = editor.getAttributes("image");
  if (
    typeof attrs.src !== "string" ||
    typeof attrs.alt !== "string" ||
    typeof attrs.caption !== "string" ||
    typeof attrs.width !== "number" ||
    (attrs.align !== "left" &&
      attrs.align !== "center" &&
      attrs.align !== "right") ||
    typeof attrs.mediaAssetId !== "string" ||
    typeof attrs.nodeId !== "string"
  ) {
    return null;
  }
  return {
    src: attrs.src,
    alt: attrs.alt,
    title: typeof attrs.title === "string" ? attrs.title : null,
    caption: attrs.caption,
    width: attrs.width,
    align: attrs.align,
    mediaAssetId: attrs.mediaAssetId,
    nodeId: attrs.nodeId,
  };
}

export function BlogContentEditor({ value, onChange }: BlogContentEditorProps) {
  const [initialValue] = useState(value);
  const onChangeRef = useRef(onChange);
  const [isPreview, setIsPreview] = useState(false);
  const [linkHref, setLinkHref] = useState("");
  const [linkError, setLinkError] = useState("");
  const [selectedImage, setSelectedImage] =
    useState<BlogImageAttributes | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const extensions = useMemo(
    () => [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        link: {
          openOnClick: false,
          autolink: false,
          linkOnPaste: false,
          isAllowedUri: (href) => isSafeLinkUrl(href),
          HTMLAttributes: { rel: "noopener noreferrer" },
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right", "justify"],
        defaultAlignment: "left",
      }),
      BlogImage,
    ],
    [],
  );

  const editor = useEditor({
    extensions,
    content: documentFromValue(initialValue),
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => {
      onChangeRef.current(JSON.stringify(currentEditor.getJSON()));
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    const updateSelectedImage = () => {
      setSelectedImage(selectedImageAttributes(editor));
    };
    editor.on("selectionUpdate", updateSelectedImage);
    editor.on("transaction", updateSelectedImage);
    updateSelectedImage();
    return () => {
      editor.off("selectionUpdate", updateSelectedImage);
      editor.off("transaction", updateSelectedImage);
    };
  }, [editor]);

  useEffect(() => {
    if (!editor || value === initialValue) {
      return;
    }
    const currentValue = JSON.stringify(editor.getJSON());
    if (value !== currentValue) {
      editor.commands.setContent(documentFromValue(value), {
        emitUpdate: false,
      });
    }
  }, [editor, initialValue, value]);

  function applyLink() {
    if (!editor || !isSafeLinkUrl(linkHref)) {
      setLinkError("Enter a safe HTTPS, HTTP, email, telephone, or local link.");
      return;
    }
    setLinkError("");
    editor.chain().focus().setLink({ href: linkHref.trim() }).run();
    setLinkHref("");
  }

  function chooseInlineImage(asset: MediaAssetSummary | null) {
    if (!editor || !asset) {
      return;
    }
    const current = selectedImageAttributes(editor);
    if (current) {
      editor
        .chain()
        .focus()
        .updateAttributes("image", {
          src: asset.url,
          alt: asset.altText,
          title: null,
          caption: asset.caption,
          mediaAssetId: asset.id,
        })
        .run();
      return;
    }

    editor
      .chain()
      .focus()
      .insertContent({
        type: "image",
        attrs: {
          src: asset.url,
          alt: asset.altText,
          title: null,
          caption: asset.caption,
          width: 100,
          align: "center",
          mediaAssetId: asset.id,
          nodeId: crypto.randomUUID(),
        },
      })
      .run();
  }

  const previewDocument = documentFromValue(value);

  return (
    <div className="blog-content-editor">
      <div className="blog-content-editor-header">
        <div>
          <strong>Article body</strong>
          <p>Use structured text and media. Legacy sections are converted safely when opened.</p>
        </div>
        <button
          aria-pressed={isPreview}
          className="admin-secondary-button"
          onClick={() => setIsPreview((current) => !current)}
          type="button"
        >
          {isPreview ? "Return to editor" : "Preview"}
        </button>
      </div>

      {!isPreview && editor && (
        <>
          <div aria-label="Article formatting" className="blog-editor-toolbar" role="toolbar">
            <button onClick={() => editor.chain().focus().setParagraph().run()} type="button">Paragraph</button>
            {([1, 2, 3] as const).map((level) => (
              <button
                aria-pressed={editor.isActive("heading", { level })}
                key={level}
                onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
                type="button"
              >
                H{level}
              </button>
            ))}
            <button
              aria-pressed={editor.isActive("bold")}
              onClick={() => editor.chain().focus().toggleBold().run()}
              type="button"
            >
              Bold
            </button>
            <button
              aria-pressed={editor.isActive("italic")}
              onClick={() => editor.chain().focus().toggleItalic().run()}
              type="button"
            >
              Italic
            </button>
            <button
              aria-pressed={editor.isActive("bulletList")}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              type="button"
            >
              Bulleted list
            </button>
            <button
              aria-pressed={editor.isActive("orderedList")}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              type="button"
            >
              Numbered list
            </button>
            <button
              aria-pressed={editor.isActive("blockquote")}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              type="button"
            >
              Quote
            </button>
            {(["left", "center", "right", "justify"] as const).map((align) => (
              <button
                aria-pressed={editor.isActive({ textAlign: align })}
                key={align}
                onClick={() => editor.chain().focus().setTextAlign(align).run()}
                type="button"
              >
                {align}
              </button>
            ))}
          </div>

          <div className="blog-editor-link-tools">
            <label className="admin-field">
              Link for selected text
              <input
                onChange={(event) => setLinkHref(event.target.value)}
                placeholder="https://example.com"
                type="text"
                value={linkHref}
              />
            </label>
            <button className="admin-secondary-button" onClick={applyLink} type="button">
              Add link
            </button>
            <button
              className="admin-text-button"
              onClick={() => editor.chain().focus().unsetLink().run()}
              type="button"
            >
              Remove link
            </button>
            {linkError && <p className="admin-form-error" role="alert">{linkError}</p>}
            <MediaPicker
              onSelect={chooseInlineImage}
              selectedAsset={null}
              selectedId={selectedImage?.mediaAssetId ?? ""}
            />
          </div>

          {selectedImage && (
            <div className="blog-editor-image-settings">
              <label className="admin-field">
                Image alternative text
                <input
                  maxLength={500}
                  onChange={(event) =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", { alt: event.target.value })
                      .run()
                  }
                  value={selectedImage.alt}
                />
              </label>
              <label className="admin-field">
                Image caption
                <input
                  maxLength={500}
                  onChange={(event) =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", { caption: event.target.value })
                      .run()
                  }
                  value={selectedImage.caption}
                />
              </label>
              <label className="admin-field">
                Image width
                <select
                  onChange={(event) =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", {
                        width: Number(event.target.value),
                      })
                      .run()
                  }
                  value={String(selectedImage.width)}
                >
                  <option value="25">25%</option>
                  <option value="50">50%</option>
                  <option value="75">75%</option>
                  <option value="100">100%</option>
                </select>
              </label>
              <label className="admin-field">
                Image alignment
                <select
                  onChange={(event) =>
                    editor
                      .chain()
                      .focus()
                      .updateAttributes("image", { align: event.target.value })
                      .run()
                  }
                  value={selectedImage.align}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </label>
              <button
                className="admin-danger-button"
                onClick={() => editor.chain().focus().deleteNode("image").run()}
                type="button"
              >
                Remove inline image
              </button>
            </div>
          )}

          <EditorContent className="blog-editor-canvas" editor={editor} />
        </>
      )}

      {isPreview && (
        <div className="blog-editor-preview">
          <BlogContentRenderer document={previewDocument} />
        </div>
      )}
      {!editor && !isPreview && (
        <p className="admin-loading" role="status">Preparing the rich-text editor…</p>
      )}
      {!editor && isPreview && (
        <div className="blog-editor-preview">
          <BlogContentRenderer document={emptyBlogContentDocument()} />
        </div>
      )}
    </div>
  );
}
