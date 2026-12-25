"use client";

import { useState } from "react";
import {
  isMediaAssetSummary,
  type MediaAssetSummary,
} from "@/lib/media/contracts";

type MediaUploadProps = {
  onUploaded: (asset: MediaAssetSummary) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  disabled?: boolean;
};

export function MediaUpload({
  onUploaded,
  onUploadingChange,
  disabled = false,
}: MediaUploadProps) {
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  function upload(file: File | undefined) {
    if (!file) {
      return;
    }

    setError("");
    setProgress(0);
    setIsUploading(true);
    onUploadingChange?.(true);
    const data = new FormData();
    data.set("file", file);
    const request = new XMLHttpRequest();
    request.open("POST", "/api/admin/media");
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onerror = () => {
      setError("The image could not be uploaded. Check your connection and try again.");
      setIsUploading(false);
      onUploadingChange?.(false);
    };
    request.onload = () => {
      let body: unknown;
      try {
        body = JSON.parse(request.responseText);
      } catch {
        setError("The server returned an invalid upload response.");
        setIsUploading(false);
        onUploadingChange?.(false);
        return;
      }

      if (request.status < 200 || request.status >= 300) {
        const message =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "string"
            ? body.error
            : "The image could not be uploaded.";
        setError(message);
        setIsUploading(false);
        onUploadingChange?.(false);
        return;
      }
      if (
        typeof body !== "object" ||
        body === null ||
        !("asset" in body) ||
        !isMediaAssetSummary(body.asset)
      ) {
        setError("The server returned incomplete media information.");
        setIsUploading(false);
        onUploadingChange?.(false);
        return;
      }

      onUploaded(body.asset);
      setProgress(100);
      setIsUploading(false);
      onUploadingChange?.(false);
    };
    request.send(data);
  }

  return (
    <div className="media-upload">
      <label className={`admin-file-input${disabled ? " is-disabled" : ""}`}>
        {isUploading ? `Uploading image… ${progress}%` : "Upload an image"}
        <input
          accept="image/avif,image/jpeg,image/png,image/webp"
          disabled={disabled || isUploading}
          onChange={(event) => {
            upload(event.target.files?.[0]);
            event.currentTarget.value = "";
          }}
          type="file"
        />
      </label>
      {disabled && (
        <p className="media-provider-status" role="status">
          Uploads are unavailable until a media provider is configured. You can add a secure image URL below.
        </p>
      )}
      {isUploading && (
        <progress aria-label="Image upload progress" max={100} value={progress} />
      )}
      {error && <p className="admin-form-error" role="alert">{error}</p>}
    </div>
  );
}
