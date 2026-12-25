"use client";

import { useRef, useState } from "react";
import {
  isMediaAssetSummary,
  type MediaAssetSummary,
} from "@/lib/media/contracts";
import { MediaUpload } from "@/components/admin/media/MediaUpload";

type MediaPickerProps = {
  selectedId: string;
  selectedAsset?: MediaAssetSummary | null;
  onSelect: (asset: MediaAssetSummary | null) => void;
};

type MediaResponse = {
  items: MediaAssetSummary[];
  total: number;
  page: number;
  pageSize: number;
  uploadEnabled: boolean;
};

function isMediaResponse(value: unknown): value is MediaResponse {
  if (typeof value !== "object" || value === null || !("items" in value)) {
    return false;
  }
  const response = value as Record<string, unknown>;
  return (
    Array.isArray(response.items) &&
    response.items.every(isMediaAssetSummary) &&
    typeof response.total === "number" &&
    typeof response.page === "number" &&
    typeof response.pageSize === "number" &&
    typeof response.uploadEnabled === "boolean"
  );
}

function getErrorMessage(body: unknown, fallback: string): string {
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
  ) {
    return body.error;
  }
  return fallback;
}

export function MediaPicker({
  selectedId,
  selectedAsset = null,
  onSelect,
}: MediaPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [assets, setAssets] = useState<MediaAssetSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [uploadEnabled, setUploadEnabled] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [externalAlt, setExternalAlt] = useState("");
  const [externalCaption, setExternalCaption] = useState("");
  const [isAddingExternal, setIsAddingExternal] = useState(false);
  const requestSequence = useRef(0);

  async function loadAssets(requestedPage = page, requestedSearch = search) {
    const requestId = ++requestSequence.current;
    setIsLoading(true);
    setError("");
    const params = new URLSearchParams({
      page: String(requestedPage),
      pageSize: "24",
      search: requestedSearch,
    });
    try {
      const response = await fetch(`/api/admin/media?${params}`, {
        cache: "no-store",
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getErrorMessage(body, "Media could not be loaded."));
      }
      if (!isMediaResponse(body)) {
        throw new Error("The server returned an invalid media list.");
      }
      if (requestId !== requestSequence.current) {
        return;
      }
      setAssets(body.items);
      setTotal(body.total);
      setUploadEnabled(body.uploadEnabled);
      setError("");
    } catch (loadError) {
      if (requestId === requestSequence.current) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Media could not be loaded.",
        );
      }
    } finally {
      if (requestId === requestSequence.current) {
        setIsLoading(false);
      }
    }
  }

  async function addExternalUrl() {
    if (!externalUrl.trim()) {
      setError("Enter a secure HTTPS image URL.");
      return;
    }
    setIsAddingExternal(true);
    setError("");
    try {
      const response = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: externalUrl,
          altText: externalAlt,
          caption: externalCaption,
        }),
      });
      const body: unknown = await response.json();
      if (
        !response.ok ||
        typeof body !== "object" ||
        body === null ||
        !("asset" in body) ||
        !isMediaAssetSummary(body.asset)
      ) {
        throw new Error(getErrorMessage(body, "The image URL could not be added."));
      }
      const asset = body.asset;
      setAssets((current) => [asset, ...current]);
      setTotal((current) => current + 1);
      onSelect(asset);
      setExternalUrl("");
      setExternalAlt("");
      setExternalCaption("");
      setIsOpen(false);
    } catch (addError) {
      setError(
        addError instanceof Error
          ? addError.message
          : "The image URL could not be added.",
      );
    } finally {
      setIsAddingExternal(false);
    }
  }

  async function deleteAsset(asset: MediaAssetSummary) {
    if (!window.confirm("Remove this media asset from the library?")) {
      return;
    }
    setError("");
    try {
      const response = await fetch(`/api/admin/media/${asset.id}`, {
        method: "DELETE",
      });
      const body: unknown = response.status === 204 ? null : await response.json();
      if (!response.ok) {
        throw new Error(getErrorMessage(body, "The media asset could not be deleted."));
      }
      setAssets((current) => current.filter((item) => item.id !== asset.id));
      setTotal((current) => Math.max(0, current - 1));
      if (selectedId === asset.id) {
        onSelect(null);
      }
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "The media asset could not be deleted.",
      );
    }
  }

  const selected =
    selectedAsset?.id === selectedId
      ? selectedAsset
      : assets.find((asset) => asset.id === selectedId);

  return (
    <div className="media-picker">
      {selected && (
        <div className="media-picker-current">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src={selected.url} />
          <span>{selected.originalFilename || selected.url}</span>
        </div>
      )}
      <div className="media-picker-actions">
        <button
          className="admin-secondary-button"
          onClick={() => {
            setPage(1);
            setIsOpen(true);
            void loadAssets(1, search);
          }}
          type="button"
        >
          {selectedId ? "Replace image" : "Choose image"}
        </button>
        {selectedId && (
          <button
            className="admin-text-button"
            onClick={() => onSelect(null)}
            type="button"
          >
            Remove from this post
          </button>
        )}
      </div>

      {isOpen && (
        <div className="media-picker-backdrop">
          <section
            aria-labelledby="media-picker-title"
            aria-modal="true"
            className="media-picker-dialog"
            role="dialog"
          >
            <header>
              <div>
                <p className="admin-eyebrow">Media library</p>
                <h2 id="media-picker-title">Choose or add an image</h2>
              </div>
              <button
                aria-label="Close media picker"
                className="admin-icon-button"
                onClick={() => setIsOpen(false)}
                type="button"
              >
                Close
              </button>
            </header>

            {error && <p className="admin-form-error" role="alert">{error}</p>}

            <div className="media-picker-tools">
              <label className="admin-field">
                Search media
                <input
                  maxLength={120}
                  onChange={(event) => {
                    const nextSearch = event.target.value;
                    setPage(1);
                    setSearch(nextSearch);
                    void loadAssets(1, nextSearch);
                  }}
                  type="search"
                  value={search}
                />
              </label>
              <MediaUpload
                disabled={!uploadEnabled}
                onUploaded={(asset) => {
                  setAssets((current) => [asset, ...current]);
                  setTotal((current) => current + 1);
                  onSelect(asset);
                  setIsOpen(false);
                }}
              />
            </div>

            <div className="media-external-form">
              <h3>Add an image URL</h3>
              <label className="admin-field">
                Secure image URL
                <input
                  maxLength={2048}
                  onChange={(event) => setExternalUrl(event.target.value)}
                  placeholder="https://example.com/image.jpg"
                  type="url"
                  value={externalUrl}
                />
              </label>
              <label className="admin-field">
                Alternative text
                <input
                  maxLength={500}
                  onChange={(event) => setExternalAlt(event.target.value)}
                  value={externalAlt}
                />
              </label>
              <label className="admin-field">
                Caption
                <input
                  maxLength={500}
                  onChange={(event) => setExternalCaption(event.target.value)}
                  value={externalCaption}
                />
              </label>
              <button
                className="admin-secondary-button"
                disabled={isAddingExternal}
                onClick={() => void addExternalUrl()}
                type="button"
              >
                {isAddingExternal ? "Adding…" : "Add URL"}
              </button>
            </div>

            {isLoading ? (
              <p className="admin-loading" role="status">Loading media…</p>
            ) : assets.length ? (
              <div className="media-picker-grid">
                {assets.map((asset) => (
                  <article className="media-picker-card" key={asset.id}>
                    <button
                      aria-pressed={selectedId === asset.id}
                      className="media-picker-select"
                      onClick={() => {
                        onSelect(asset);
                        setIsOpen(false);
                      }}
                      type="button"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img alt={asset.altText} loading="lazy" src={asset.url} />
                      <span>{asset.originalFilename || asset.url}</span>
                      <small>
                        {asset.width && asset.height
                          ? `${asset.width} × ${asset.height}`
                          : asset.provider}
                      </small>
                    </button>
                    <button
                      className="admin-danger-button"
                      onClick={() => void deleteAsset(asset)}
                      type="button"
                    >
                      Delete
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <p className="admin-empty">No media assets match this search.</p>
            )}

            {total > 24 && (
              <nav aria-label="Media pages" className="admin-pagination">
                <button
                  disabled={page <= 1 || isLoading}
                  onClick={() => {
                    const nextPage = page - 1;
                    setPage(nextPage);
                    void loadAssets(nextPage, search);
                  }}
                  type="button"
                >
                  Previous
                </button>
                <span>Page {page} · {total} assets</span>
                <button
                  disabled={page * 24 >= total || isLoading}
                  onClick={() => {
                    const nextPage = page + 1;
                    setPage(nextPage);
                    void loadAssets(nextPage, search);
                  }}
                  type="button"
                >
                  Next
                </button>
              </nav>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
