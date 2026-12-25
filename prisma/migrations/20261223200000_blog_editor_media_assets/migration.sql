CREATE TYPE "MediaStorageType" AS ENUM ('CLOUDINARY', 'EXTERNAL');

CREATE TABLE "MediaAsset" (
    "id" UUID NOT NULL,
    "provider" "MediaStorageType" NOT NULL,
    "providerAssetId" TEXT,
    "url" TEXT NOT NULL,
    "originalFilename" TEXT,
    "contentType" TEXT,
    "format" TEXT,
    "byteSize" INTEGER,
    "width" INTEGER,
    "height" INTEGER,
    "altText" TEXT NOT NULL DEFAULT '',
    "caption" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "BlogPost"
    ADD COLUMN "contentJson" JSONB,
    ADD COLUMN "featuredImageId" UUID,
    ADD COLUMN "featuredImageAlt" TEXT NOT NULL DEFAULT '',
    ADD COLUMN "featuredImageCaption" TEXT NOT NULL DEFAULT '';

CREATE TABLE "BlogPostInlineImage" (
    "blogPostId" UUID NOT NULL,
    "nodeId" UUID NOT NULL,
    "mediaAssetId" UUID NOT NULL,

    CONSTRAINT "BlogPostInlineImage_pkey" PRIMARY KEY ("blogPostId", "nodeId")
);

CREATE UNIQUE INDEX "MediaAsset_provider_providerAssetId_key"
    ON "MediaAsset"("provider", "providerAssetId");

CREATE INDEX "MediaAsset_provider_createdAt_idx"
    ON "MediaAsset"("provider", "createdAt");

CREATE INDEX "BlogPost_featuredImageId_idx"
    ON "BlogPost"("featuredImageId");

CREATE INDEX "BlogPostInlineImage_mediaAssetId_idx"
    ON "BlogPostInlineImage"("mediaAssetId");

ALTER TABLE "BlogPost"
    ADD CONSTRAINT "BlogPost_featuredImageId_fkey"
    FOREIGN KEY ("featuredImageId") REFERENCES "MediaAsset"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "BlogPostInlineImage"
    ADD CONSTRAINT "BlogPostInlineImage_blogPostId_fkey"
    FOREIGN KEY ("blogPostId") REFERENCES "BlogPost"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "BlogPostInlineImage"
    ADD CONSTRAINT "BlogPostInlineImage_mediaAssetId_fkey"
    FOREIGN KEY ("mediaAssetId") REFERENCES "MediaAsset"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
