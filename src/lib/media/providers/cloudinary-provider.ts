import "server-only";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import type {
  MediaProvider,
  MediaProviderAsset,
  MediaUploadInput,
} from "@/lib/media/contracts";

type CloudinaryCredentials = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

export class CloudinaryMediaProvider implements MediaProvider {
  readonly type = "CLOUDINARY" as const;

  constructor(credentials: CloudinaryCredentials) {
    cloudinary.config({
      cloud_name: credentials.cloudName,
      api_key: credentials.apiKey,
      api_secret: credentials.apiSecret,
      secure: true,
    });
  }

  async upload(input: MediaUploadInput): Promise<MediaProviderAsset> {
    const uploaded = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "mannsafar/blog",
          resource_type: "image",
          allowed_formats: ["avif", "jpg", "jpeg", "png", "webp"],
          transformation: [{ quality: "auto", fetch_format: "auto" }],
        },
        (error, result) => {
          if (error) {
            reject(new Error("The configured media provider rejected the upload."));
            return;
          }
          if (!result) {
            reject(new Error("The configured media provider returned no upload result."));
            return;
          }
          resolve(result);
        },
      );
      stream.end(Buffer.from(input.bytes));
    });

    return {
      providerAssetId: uploaded.public_id,
      url: uploaded.secure_url,
      format: uploaded.format || null,
      contentType: input.contentType,
      byteSize: uploaded.bytes,
      width: uploaded.width || null,
      height: uploaded.height || null,
    };
  }

  async delete(providerAssetId: string): Promise<void> {
    const result = await cloudinary.uploader.destroy(providerAssetId, {
      resource_type: "image",
      invalidate: true,
    });
    if (result.result !== "ok" && result.result !== "not found") {
      throw new Error("The configured media provider could not delete the asset.");
    }
  }
}
