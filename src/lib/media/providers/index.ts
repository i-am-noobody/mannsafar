import "server-only";
import { CloudinaryMediaProvider } from "@/lib/media/providers/cloudinary-provider";
import type { MediaProvider } from "@/lib/media/contracts";

export function getMediaProvider(): MediaProvider | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }
  return new CloudinaryMediaProvider({ cloudName, apiKey, apiSecret });
}
