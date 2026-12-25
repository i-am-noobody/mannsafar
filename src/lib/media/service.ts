import "server-only";
import { Prisma, type MediaAsset } from "@prisma/client";
import { getPrismaClient } from "@/lib/prisma";
import type { MediaUploadInput } from "@/lib/media/contracts";
import { getMediaProvider } from "@/lib/media/providers";

export const MAX_MEDIA_FILE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_MEDIA_TYPES = new Set([
  "image/avif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export class MediaServiceError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "MediaServiceError";
  }
}

export async function uploadMedia(
  input: MediaUploadInput,
): Promise<MediaAsset> {
  if (!ALLOWED_MEDIA_TYPES.has(input.contentType)) {
    throw new MediaServiceError("Upload a JPG, PNG, WebP, or AVIF image.", 415);
  }
  if (input.bytes.byteLength === 0 || input.bytes.byteLength > MAX_MEDIA_FILE_BYTES) {
    throw new MediaServiceError("Images must be smaller than 5 MB.", 413);
  }

  const provider = getMediaProvider();
  if (!provider) {
    throw new MediaServiceError(
      "Image uploads are not configured. Add a secure image URL or configure a media provider.",
      503,
    );
  }

  const uploaded = await provider.upload(input);
  const prisma = getPrismaClient();
  try {
    return await prisma.mediaAsset.create({
      data: {
        provider: provider.type,
        providerAssetId: uploaded.providerAssetId,
        url: uploaded.url,
        originalFilename: input.filename.slice(0, 255),
        contentType: uploaded.contentType,
        format: uploaded.format,
        byteSize: uploaded.byteSize,
        width: uploaded.width,
        height: uploaded.height,
      },
    });
  } catch (error) {
    try {
      await provider.delete(uploaded.providerAssetId);
    } catch {
      console.error("Uploaded media could not be cleaned up after a database error.");
    }
    throw error;
  }
}

function isHttpsImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch (error) {
    if (error instanceof TypeError) {
      return false;
    }
    throw error;
  }
}

export async function createExternalMedia(input: {
  url: string;
  altText: string;
  caption: string;
}): Promise<MediaAsset> {
  const url = input.url.trim();
  if (url.length > 2048 || !isHttpsImageUrl(url)) {
    throw new MediaServiceError(
      "Enter a secure HTTPS image URL without embedded credentials.",
      400,
    );
  }
  return getPrismaClient().mediaAsset.create({
    data: {
      provider: "EXTERNAL",
      url,
      altText: input.altText.trim(),
      caption: input.caption.trim(),
    },
  });
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const prisma = getPrismaClient();
  const provider = getMediaProvider();

  try {
    await prisma.$transaction(async (transaction) => {
      const assets = await transaction.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "MediaAsset" WHERE "id" = ${id}::uuid FOR UPDATE
      `;
      if (assets.length === 0) {
        throw new MediaServiceError("The media asset was not found.", 404);
      }

      const asset = await transaction.mediaAsset.findUniqueOrThrow({
        where: { id },
        include: {
          _count: {
            select: {
              featuredForPosts: true,
              inlineReferences: true,
            },
          },
        },
      });
      if (
        asset._count.featuredForPosts > 0 ||
        asset._count.inlineReferences > 0
      ) {
        throw new MediaServiceError(
          "This image is still used by a blog post. Replace or remove those references first.",
          409,
        );
      }

      if (asset.provider === "CLOUDINARY") {
        if (!provider) {
          throw new MediaServiceError(
            "Cloudinary is not configured, so this asset cannot be deleted from its provider.",
            503,
          );
        }
        if (!asset.providerAssetId) {
          throw new MediaServiceError(
            "The Cloudinary asset is missing its provider reference.",
            409,
          );
        }
        await provider.delete(asset.providerAssetId);
      }

      await transaction.mediaAsset.delete({ where: { id } });
    });
  } catch (error) {
    if (error instanceof MediaServiceError) {
      throw error;
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      throw new MediaServiceError(
        "This image became linked to a blog post and could not be deleted.",
        409,
      );
    }
    throw error;
  }
}

export function toMediaAssetSummary(asset: MediaAsset) {
  return {
    id: asset.id,
    provider: asset.provider,
    url: asset.url,
    originalFilename: asset.originalFilename,
    contentType: asset.contentType,
    format: asset.format,
    byteSize: asset.byteSize,
    width: asset.width,
    height: asset.height,
    altText: asset.altText,
    caption: asset.caption,
    createdAt: asset.createdAt.toISOString(),
  };
}

export function mediaProviderIsConfigured(): boolean {
  return getMediaProvider() !== null;
}
