export type MediaStorageType = "CLOUDINARY" | "EXTERNAL";

export type MediaAssetSummary = {
  id: string;
  provider: MediaStorageType;
  url: string;
  originalFilename: string | null;
  contentType: string | null;
  format: string | null;
  byteSize: number | null;
  width: number | null;
  height: number | null;
  altText: string;
  caption: string;
  createdAt: string;
};

export function isMediaAssetSummary(
  value: unknown,
): value is MediaAssetSummary {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const asset = value as Record<string, unknown>;
  return (
    typeof asset.id === "string" &&
    (asset.provider === "CLOUDINARY" || asset.provider === "EXTERNAL") &&
    typeof asset.url === "string" &&
    (typeof asset.originalFilename === "string" ||
      asset.originalFilename === null) &&
    (typeof asset.contentType === "string" || asset.contentType === null) &&
    (typeof asset.format === "string" || asset.format === null) &&
    (typeof asset.byteSize === "number" || asset.byteSize === null) &&
    (typeof asset.width === "number" || asset.width === null) &&
    (typeof asset.height === "number" || asset.height === null) &&
    typeof asset.altText === "string" &&
    typeof asset.caption === "string" &&
    typeof asset.createdAt === "string"
  );
}

export type MediaUploadInput = {
  bytes: Uint8Array;
  filename: string;
  contentType: string;
};

export type MediaProviderAsset = {
  providerAssetId: string;
  url: string;
  format: string | null;
  contentType: string;
  byteSize: number;
  width: number | null;
  height: number | null;
};

export interface MediaProvider {
  readonly type: "CLOUDINARY";
  upload(input: MediaUploadInput): Promise<MediaProviderAsset>;
  delete(providerAssetId: string): Promise<void>;
}
