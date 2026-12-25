import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/auth/authorization";
import { getPrismaClient } from "@/lib/prisma";
import {
  ALLOWED_MEDIA_TYPES,
  MAX_MEDIA_FILE_BYTES,
  MediaServiceError,
  createExternalMedia,
  mediaProviderIsConfigured,
  toMediaAssetSummary,
  uploadMedia,
} from "@/lib/media/service";

const externalMediaSchema = z
  .object({
    url: z.string().trim().min(1).max(2048),
    altText: z.string().trim().max(500).default(""),
    caption: z.string().trim().max(500).default(""),
  })
  .strict();

function errorResponse(error: unknown) {
  if (error instanceof MediaServiceError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      { error: "Review the image URL and metadata, then try again." },
      { status: 400 },
    );
  }
  if (error instanceof SyntaxError) {
    return NextResponse.json({ error: "The request body is invalid." }, { status: 400 });
  }
  return NextResponse.json(
    { error: "The media request could not be completed." },
    { status: 500 },
  );
}

export async function GET(request: NextRequest) {
  const authorization = await authorizeAdminApi(request);
  if (authorization.response) {
    return authorization.response;
  }

  const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
  const requestedSize = Number(request.nextUrl.searchParams.get("pageSize") ?? "24");
  const searchResult = z
    .string()
    .trim()
    .max(120)
    .safeParse(request.nextUrl.searchParams.get("search") ?? "");
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(requestedSize) || requestedSize < 1 || !searchResult.success) {
    return NextResponse.json({ error: "The media search parameters are invalid." }, { status: 400 });
  }

  const pageSize = Math.min(requestedSize, 100);
  const search = searchResult.data;
  const where = search
    ? {
        OR: [
          { originalFilename: { contains: search, mode: "insensitive" as const } },
          { altText: { contains: search, mode: "insensitive" as const } },
          { caption: { contains: search, mode: "insensitive" as const } },
          { url: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  try {
    const prisma = getPrismaClient();
    const [assets, total] = await prisma.$transaction([
      prisma.mediaAsset.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.mediaAsset.count({ where }),
    ]);
    return NextResponse.json(
      {
        items: assets.map(toMediaAssetSummary),
        page,
        pageSize,
        total,
        uploadEnabled: mediaProviderIsConfigured(),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const authorization = await authorizeAdminApi(request, true);
  if (authorization.response) {
    return authorization.response;
  }

  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Choose an image file to upload." }, { status: 400 });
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
      const asset = await uploadMedia({
        bytes: new Uint8Array(await file.arrayBuffer()),
        filename: file.name,
        contentType: file.type,
      });
      return NextResponse.json({ asset: toMediaAssetSummary(asset) }, { status: 201 });
    }

    const input = externalMediaSchema.parse(await request.json());
    const asset = await createExternalMedia(input);
    return NextResponse.json({ asset: toMediaAssetSummary(asset) }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
