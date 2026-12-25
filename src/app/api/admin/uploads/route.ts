import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/auth/authorization";
import {
  ALLOWED_MEDIA_TYPES,
  MAX_MEDIA_FILE_BYTES,
  MediaServiceError,
  toMediaAssetSummary,
  uploadMedia,
} from "@/lib/media/service";

export async function POST(request: NextRequest) {
  const authorization = await authorizeAdminApi(request, true);
  if (authorization.response) {
    return authorization.response;
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Choose an image file to upload." },
      { status: 400 },
    );
  }
  if (!ALLOWED_MEDIA_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Upload a JPG, PNG, WebP, or AVIF image." },
      { status: 415 },
    );
  }
  if (file.size === 0 || file.size > MAX_MEDIA_FILE_BYTES) {
    return NextResponse.json(
      { error: "Images must be smaller than 5 MB." },
      { status: 413 },
    );
  }

  try {
    const asset = await uploadMedia({
      bytes: new Uint8Array(await file.arrayBuffer()),
      filename: file.name,
      contentType: file.type,
    });
    return NextResponse.json({
      url: asset.url,
      asset: toMediaAssetSummary(asset),
    });
  } catch (error) {
    if (error instanceof MediaServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: "The image could not be uploaded. Please try again." },
      { status: 502 },
    );
  }
}
