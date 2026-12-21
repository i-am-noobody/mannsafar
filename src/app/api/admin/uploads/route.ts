import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/auth/authorization";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/avif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export async function POST(request: NextRequest) {
  const authorization = await authorizeAdminApi(request, true);
  if (authorization.response) {
    return authorization.response;
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Image uploads are not configured on this website." },
      { status: 503 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Choose an image file to upload." },
      { status: 400 },
    );
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Upload a JPG, PNG, WebP, or AVIF image." },
      { status: 415 },
    );
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "Images must be smaller than 5 MB." },
      { status: 413 },
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    const uploaded = await new Promise<UploadApiResponse>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "mannsafar",
            resource_type: "image",
            allowed_formats: ["avif", "jpg", "jpeg", "png", "webp"],
            transformation: [{ quality: "auto", fetch_format: "auto" }],
          },
          (error, result) => {
            if (error) {
              reject(error);
              return;
            }
            if (!result) {
              reject(new Error("Cloudinary did not return an upload result."));
              return;
            }
            resolve(result);
          },
        );
        stream.end(buffer);
      },
    );

    return NextResponse.json({ url: uploaded.secure_url });
  } catch (error) {
    console.error("Cloudinary image upload failed.", error);
    return NextResponse.json(
      { error: "The image could not be uploaded. Please try again." },
      { status: 502 },
    );
  }
}
