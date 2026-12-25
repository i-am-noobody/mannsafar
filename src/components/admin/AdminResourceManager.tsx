"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { BlogContentEditor } from "@/components/admin/blog/BlogContentEditor";
import { MediaPicker } from "@/components/admin/media/MediaPicker";
import { MediaUpload } from "@/components/admin/media/MediaUpload";
import type {
  AdminFieldOption,
  AdminResourceColumn,
  AdminResourceFilter,
  AdminResourceField,
} from "@/components/admin/resource-types";
import {
  normalizeBlogContentDocument,
  readBlogContentDocument,
} from "@/lib/blog-content";
import {
  isMediaAssetSummary,
  type MediaAssetSummary,
} from "@/lib/media/contracts";

type AdminRecord = Record<string, unknown>;

type ResourceResponse = {
  items?: unknown[];
  page?: number;
  pageSize?: number;
  total?: number;
  error?: string;
};

type EditingRecord = {
  record: AdminRecord | null;
  isNew: boolean;
};

type AdminResourceManagerProps = {
  endpoint: string;
  title: string;
  description: string;
  fields: AdminResourceField[];
  columns: AdminResourceColumn[];
  filters?: AdminResourceFilter[];
  deleteWarning?: string;
  createLabel: string;
  singleton?: boolean;
  deletable?: boolean;
};

const PAGE_SIZE = 20;

function isRecord(value: unknown): value is AdminRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getNestedValue(record: AdminRecord, key: string): unknown {
  return key.split(".").reduce<unknown>((current, part) => {
    if (!isRecord(current)) {
      return undefined;
    }
    return current[part];
  }, record);
}

function formatCell(value: unknown, format?: AdminResourceColumn["format"]) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }
  if (format === "boolean") {
    return value ? "Yes" : "No";
  }
  if (format === "weekday" && typeof value === "number") {
    return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][value] ?? "—";
  }
  if (format === "date" && (typeof value === "string" || value instanceof Date)) {
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime())
      ? "—"
      : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
  }
  if (typeof value === "object") {
    return "Details";
  }
  const text = String(value);
  return text.length > 120 ? `${text.slice(0, 117)}…` : text;
}

function fieldValue(
  field: AdminResourceField,
  record: AdminRecord | null,
): string | boolean {
  if (field.type === "richtext") {
    const document = readBlogContentDocument(
      record?.[field.name],
      typeof record?.content === "string" ? record.content : "",
    );
    return JSON.stringify(document);
  }
  const value = record?.[field.name];
  if (field.type === "checkbox") {
    return Boolean(value);
  }
  if (field.type === "date" && value) {
    return String(value).slice(0, 10);
  }
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "object") {
    return "";
  }
  return String(value);
}

function getErrorMessage(body: unknown, fallback: string): string {
  if (isRecord(body) && typeof body.error === "string") {
    return body.error;
  }
  return fallback;
}

export function AdminResourceManager({
  endpoint,
  title,
  description,
  fields,
  columns,
  filters = [],
  deleteWarning,
  createLabel,
  singleton = false,
  deletable = true,
}: AdminResourceManagerProps) {
  const [items, setItems] = useState<AdminRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [editing, setEditing] = useState<EditingRecord | null>(null);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [remoteOptions, setRemoteOptions] = useState<
    Record<string, AdminFieldOption[]>
  >({});
  const [uploadingField, setUploadingField] = useState("");

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const emptyValues = useMemo(
    () =>
      Object.fromEntries(
        fields.map((field) => [field.name, fieldValue(field, null)]),
      ),
    [fields],
  );

  const fetchItems = useCallback(
    async (requestedPage: number): Promise<ResourceResponse> => {
      const params = new URLSearchParams({
        page: String(requestedPage),
        pageSize: String(PAGE_SIZE),
      });
      if (search) {
        params.set("search", search);
      }
      if (filter) {
        params.set("filter", filter);
      }

      const response = await fetch(`${endpoint}?${params.toString()}`, {
        cache: "no-store",
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getErrorMessage(body, "Content could not be loaded."));
      }
      if (!isRecord(body) || !Array.isArray(body.items)) {
        throw new Error("The server returned an unexpected response.");
      }
      return body as ResourceResponse;
    },
    [endpoint, filter, search],
  );

  const applyItems = useCallback((result: ResourceResponse) => {
    setError("");
    setItems((result.items ?? []).filter(isRecord));
    setTotal(typeof result.total === "number" ? result.total : 0);
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    fetchItems(page)
      .then((result) => {
        if (active) {
          applyItems(result);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Content could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [applyItems, fetchItems, page]);

  const loadItems = useCallback(
    async (requestedPage: number) => {
      setIsLoading(true);
      setError("");
      try {
        applyItems(await fetchItems(requestedPage));
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Content could not be loaded.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [applyItems, fetchItems],
  );

  useEffect(() => {
    let active = true;
    const optionFields = fields.filter(
      (field) => field.optionsEndpoint && !field.options,
    );

    async function loadOptions() {
      const entries = await Promise.all(
        optionFields.map(async (field) => {
          const response = await fetch(
            `/api/admin/${field.optionsEndpoint}?pageSize=100`,
            { cache: "no-store" },
          );
          const body: unknown = await response.json();
          if (!response.ok || !isRecord(body) || !Array.isArray(body.items)) {
            throw new Error(
              getErrorMessage(body, `Options for ${field.label} could not be loaded.`),
            );
          }
          const options = body.items
            .filter(isRecord)
            .map((item) => ({
              value: String(
                item[field.optionValue ?? "id"] ?? "",
              ),
              label: String(
                item[field.optionLabel ?? "name"] ?? "Untitled",
              ),
            }));
          return [field.name, options] as const;
        }),
      );

      if (active) {
        setRemoteOptions(Object.fromEntries(entries));
      }
    }

    if (optionFields.length > 0) {
      void loadOptions().catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Related options could not be loaded.",
          );
        }
      });
    }

    return () => {
      active = false;
    };
  }, [fields]);

  function startCreate() {
    setError("");
    setNotice("");
    setValues(emptyValues);
    setEditing({ record: null, isNew: true });
  }

  function startEdit(record: AdminRecord) {
    setError("");
    setNotice("");
    setValues(
      Object.fromEntries(
        fields.map((field) => [
          field.name,
          fieldValue(field, record),
        ]),
      ),
    );
    setEditing({ record, isNew: false });
  }

  function closeEditor() {
    setEditing(null);
    setValues(emptyValues);
    setError("");
  }

  function setFieldValue(name: string, value: string | boolean) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function makePayload(): AdminRecord {
    const payload: AdminRecord = {};
    for (const field of fields) {
      const value = values[field.name];

      if (field.type === "richtext") {
        try {
          payload[field.name] = normalizeBlogContentDocument(
            JSON.parse(String(value)),
          );
        } catch {
          throw new Error("The article body is invalid. Review the content and try again.");
        }
      } else if (field.type === "checkbox") {
        payload[field.name] = Boolean(value);
      } else if (value === "" && field.nullable) {
        payload[field.name] = null;
      } else if (value === "" && field.type === "number") {
        if (field.required) {
          payload[field.name] = 0;
        }
      } else if (
        (field.type === "number" || field.valueType === "number") &&
        typeof value === "string" &&
        value !== ""
      ) {
        payload[field.name] = Number(value);
      } else if (value !== undefined) {
        payload[field.name] = value;
      }
    }
    return payload;
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) {
      return;
    }

    setIsSaving(true);
    setError("");
    setNotice("");
    const isSingleton = singleton;
    const recordId = editing.record?.id;
    const url =
      !editing.isNew && !isSingleton && typeof recordId === "string"
        ? `${endpoint}/${encodeURIComponent(recordId)}`
        : endpoint;
    const method = isSingleton || !editing.isNew ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(makePayload()),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getErrorMessage(body, "The record could not be saved."));
      }
      setNotice(`${title} saved successfully.`);
      closeEditor();
      setIsLoading(true);
      await loadItems(page);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "The record could not be saved.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(record: AdminRecord) {
    if (typeof record.id !== "string" || deletingId) {
      return;
    }
    const labelField = fields.find((field) =>
      ["title", "name", "question", "slug", "displayName", "quote"].includes(
        field.name,
      ),
    );
    const labelValue = labelField ? record[labelField.name] : undefined;
    const label =
      typeof labelValue === "string" && labelValue.trim()
        ? labelValue.trim()
        : "this record";
    const impact =
      deleteWarning ?? "This action cannot be undone.";
    if (!window.confirm(`Delete ${JSON.stringify(label)}?\n\n${impact}`)) {
      return;
    }

    setError("");
    setNotice("");
    setDeletingId(record.id);
    try {
      const response = await fetch(
        `${endpoint}/${encodeURIComponent(record.id)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        const body: unknown = await response.json();
        throw new Error(getErrorMessage(body, "The record could not be deleted."));
      }
      setNotice(`${title} deleted successfully.`);
      setIsLoading(true);
      await loadItems(page);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "The record could not be deleted.",
      );
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section className="admin-resource">
      <header className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Content management</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {(!singleton || items.length === 0) && (
          <button className="admin-primary-button" onClick={startCreate} type="button">
            {createLabel}
          </button>
        )}
      </header>

      {error && (
        <p className="admin-form-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p aria-live="polite" className="admin-form-success" role="status">
          {notice}
        </p>
      )}

      <div className="admin-resource-tools">
        {!singleton && (
          <label className="admin-field admin-resource-search">
            Search {title.toLowerCase()}
            <input
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Enter a name, title, email, or keyword"
              type="search"
              value={searchInput}
            />
          </label>
        )}
        {filters.map((resourceFilter) => (
          <label
            className="admin-field admin-resource-filter"
            key={resourceFilter.label}
          >
            {resourceFilter.label}
            <select
              onChange={(event) => {
                setPage(1);
                setFilter(event.target.value);
              }}
              value={filter}
            >
              <option value="">All</option>
              {resourceFilter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ))}
        <p className="admin-list-count">
          Showing {items.length} of {total} {title.toLowerCase()}.
        </p>
      </div>

      {editing && (
        <form className="admin-editor" onSubmit={handleSave}>
          <div className="admin-editor-heading">
            <h2>{editing.isNew ? createLabel : `Edit ${title.toLowerCase()}`}</h2>
            <button
              aria-label="Close editor"
              className="admin-icon-button"
              onClick={closeEditor}
              type="button"
            >
              Close
            </button>
          </div>
          <div className="admin-form-grid">
            {fields.map((field) => {
              const fieldId = `field-${field.name}`;
              const value = values[field.name] ?? "";
              const options =
                field.options ?? remoteOptions[field.name] ?? [];

              if (field.type === "checkbox") {
                return (
                  <label className="admin-checkbox-field" htmlFor={fieldId} key={field.name}>
                    <input
                      checked={Boolean(value)}
                      id={fieldId}
                      onChange={(event) =>
                        setFieldValue(field.name, event.target.checked)
                      }
                      type="checkbox"
                    />
                    <span>{field.label}</span>
                  </label>
                );
              }

              if (field.type === "textarea") {
                return (
                  <label className="admin-field admin-field-wide" htmlFor={fieldId} key={field.name}>
                    {field.label}
                    <textarea
                      id={fieldId}
                      maxLength={field.maxLength}
                      onChange={(event) =>
                        setFieldValue(field.name, event.target.value)
                      }
                      required={field.required}
                      rows={field.rows ?? 5}
                      value={String(value)}
                    />
                    {field.helper && <small>{field.helper}</small>}
                  </label>
                );
              }

              if (field.type === "richtext") {
                const recordId =
                  typeof editing.record?.id === "string"
                    ? editing.record.id
                    : "new";
                return (
                  <div
                    className="admin-field admin-field-wide"
                    key={`${field.name}-${recordId}`}
                  >
                    {field.helper && <small>{field.helper}</small>}
                    <Suspense
                      fallback={
                        <p className="admin-loading" role="status">
                          Preparing the rich-text editor…
                        </p>
                      }
                    >
                      <BlogContentEditor
                        key={recordId}
                        onChange={(nextValue) =>
                          setFieldValue(field.name, nextValue)
                        }
                        value={String(value)}
                      />
                    </Suspense>
                  </div>
                );
              }

              if (field.type === "media") {
                const selectedValue = String(value);
                const mediaValue = field.media?.previewKey
                  ? editing.record?.[field.media.previewKey]
                  : undefined;
                const selectedAsset: MediaAssetSummary | null =
                  isMediaAssetSummary(mediaValue) ? mediaValue : null;
                return (
                  <div className="admin-field admin-field-wide" key={field.name}>
                    <span>{field.label}</span>
                    <MediaPicker
                      onSelect={(asset) => {
                        setFieldValue(field.name, asset?.id ?? "");
                        if (field.media?.altField) {
                          setFieldValue(
                            field.media.altField,
                            asset?.altText ?? "",
                          );
                        }
                        if (field.media?.captionField) {
                          setFieldValue(
                            field.media.captionField,
                            asset?.caption ?? "",
                          );
                        }
                      }}
                      selectedAsset={selectedAsset}
                      selectedId={selectedValue}
                    />
                    {field.helper && <small>{field.helper}</small>}
                  </div>
                );
              }

              if (field.type === "select") {
                return (
                  <label className="admin-field" htmlFor={fieldId} key={field.name}>
                    {field.label}
                    <select
                      id={fieldId}
                      onChange={(event) =>
                        setFieldValue(field.name, event.target.value)
                      }
                      required={field.required}
                      value={String(value)}
                    >
                      {!field.required && <option value="">Not set</option>}
                      {options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {field.helper && <small>{field.helper}</small>}
                  </label>
                );
              }

              if (field.type === "image") {
                return (
                  <div className="admin-field admin-field-wide" key={field.name}>
                    <label htmlFor={fieldId}>{field.label}</label>
                    <input
                      id={fieldId}
                      onChange={(event) =>
                        setFieldValue(field.name, event.target.value)
                      }
                      type="url"
                      value={String(value)}
                    />
                    <MediaUpload
                      onUploaded={(asset) =>
                        setFieldValue(field.name, asset.url)
                      }
                      onUploadingChange={(uploading) =>
                        setUploadingField(uploading ? field.name : "")
                      }
                    />
                    {field.helper && <small>{field.helper}</small>}
                  </div>
                );
              }

              return (
                <label className="admin-field" htmlFor={fieldId} key={field.name}>
                  {field.label}
                  <input
                    id={fieldId}
                    max={field.max}
                    maxLength={field.maxLength}
                    min={field.min}
                    onChange={(event) =>
                      setFieldValue(field.name, event.target.value)
                    }
                    required={field.required}
                    step={field.type === "number" ? "1" : undefined}
                    type={field.type}
                    value={String(value)}
                  />
                  {field.helper && <small>{field.helper}</small>}
                </label>
              );
            })}
          </div>
          <div className="admin-editor-actions">
            <button
              className="admin-secondary-button"
              onClick={closeEditor}
              type="button"
            >
              Cancel
            </button>
            <button
              className="admin-primary-button"
              disabled={isSaving || Boolean(uploadingField)}
              type="submit"
            >
              {isSaving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-table-wrap">
        {isLoading ? (
          <p className="admin-loading" role="status">
            Loading {title.toLowerCase()}…
          </p>
        ) : items.length === 0 ? (
          <p className="admin-empty">
            {search || filter
              ? `No ${title.toLowerCase()} match the current search and filter.`
              : `No ${title.toLowerCase()} have been added yet.`}
          </p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key} scope="col">
                    {column.label}
                  </th>
                ))}
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((record, index) => (
                <tr key={typeof record.id === "string" ? record.id : index}>
                  {columns.map((column) => (
                    <td key={column.key}>
                      {formatCell(getNestedValue(record, column.key), column.format)}
                    </td>
                  ))}
                  <td className="admin-table-actions">
                    <button
                      className="admin-text-button"
                      onClick={() => startEdit(record)}
                      type="button"
                    >
                      Edit
                    </button>
                    {deletable && !singleton && (
                      <button
                        className="admin-danger-button"
                        disabled={Boolean(deletingId)}
                        onClick={() => void handleDelete(record)}
                        type="button"
                      >
                        {deletingId === record.id ? "Deleting…" : "Delete"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pageCount > 1 && (
        <nav aria-label={`${title} pages`} className="admin-pagination">
          <button
            disabled={page <= 1 || isLoading}
            onClick={() => {
              setError("");
              setIsLoading(true);
              setPage((current) => current - 1);
            }}
            type="button"
          >
            Previous
          </button>
          <span>
            Page {page} of {pageCount} · {total} records
          </span>
          <button
            disabled={page >= pageCount || isLoading}
            onClick={() => {
              setError("");
              setIsLoading(true);
              setPage((current) => current + 1);
            }}
            type="button"
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}
