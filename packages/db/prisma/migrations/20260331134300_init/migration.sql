CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "Role" AS ENUM ('ADMIN', 'EDITOR', 'VIEWER');
CREATE TYPE "VideoStatus" AS ENUM ('QUEUED', 'PROCESSING', 'READY', 'FAILED', 'REJECTED');
CREATE TYPE "SourceType" AS ENUM ('UPLOAD', 'MANUAL', 'PROVIDER', 'CREATOR_SUBMISSION');
CREATE TYPE "LicenseType" AS ENUM ('OWNED', 'LICENSED', 'USER_SUBMITTED', 'PARTNER_PROVIDED', 'UNKNOWN');
CREATE TYPE "VideoVisibility" AS ENUM ('PRIVATE', 'UNLISTED', 'PUBLIC');
CREATE TYPE "AspectRatioBucket" AS ENUM ('PORTRAIT', 'LANDSCAPE', 'SQUARE', 'OTHER');
CREATE TYPE "IngestionJobStatus" AS ENUM ('PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED');

CREATE TABLE "users" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "email" TEXT NOT NULL,
  "name" TEXT,
  "role" "Role" NOT NULL DEFAULT 'VIEWER',
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "videos" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "source_type" "SourceType" NOT NULL,
  "source_name" TEXT,
  "source_reference" TEXT,
  "attribution_url" TEXT,
  "external_id" TEXT,
  "license_type" "LicenseType" NOT NULL,
  "owner_id" UUID,
  "uploaded_by_id" UUID,
  "duration_ms" INTEGER,
  "width" INTEGER,
  "height" INTEGER,
  "fps" DOUBLE PRECISION,
  "aspect_ratio" DOUBLE PRECISION,
  "aspect_ratio_bucket" "AspectRatioBucket",
  "file_size_bytes" BIGINT,
  "mime_type" TEXT,
  "checksum_sha256" TEXT,
  "perceptual_hash" TEXT,
  "storage_key_original" TEXT,
  "storage_key_master" TEXT,
  "storage_key_thumbnail" TEXT,
  "storage_key_poster" TEXT,
  "storage_key_preview" TEXT,
  "cdn_url_master" TEXT,
  "cdn_url_thumbnail" TEXT,
  "cdn_url_poster" TEXT,
  "cdn_url_preview" TEXT,
  "preview_start_ms" INTEGER,
  "audio_present" BOOLEAN NOT NULL DEFAULT false,
  "published" BOOLEAN NOT NULL DEFAULT false,
  "published_at" TIMESTAMPTZ(6),
  "visibility" "VideoVisibility" NOT NULL DEFAULT 'PRIVATE',
  "status" "VideoStatus" NOT NULL DEFAULT 'QUEUED',
  "moderation_notes" TEXT,
  "processing_error" TEXT,
  "processing_attempt_count" INTEGER NOT NULL DEFAULT 0,
  "trending_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "quality_score" DOUBLE PRECISION,
  "deleted_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "videos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "video_tags" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "video_id" UUID NOT NULL,
  "tag" TEXT NOT NULL,
  "normalized_tag" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "video_tags_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "video_metrics" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "video_id" UUID NOT NULL,
  "views" BIGINT NOT NULL DEFAULT 0,
  "saves" BIGINT NOT NULL DEFAULT 0,
  "recreate_clicks" BIGINT NOT NULL DEFAULT 0,
  "detail_opens" BIGINT NOT NULL DEFAULT 0,
  "shares" BIGINT NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "video_metrics_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "collections" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT,
  "cover_video_id" UUID,
  "published" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "collection_videos" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "collection_id" UUID NOT NULL,
  "video_id" UUID NOT NULL,
  "position" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "collection_videos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ingestion_jobs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "source_type" "SourceType" NOT NULL,
  "source_name" TEXT,
  "source_payload_json" JSONB NOT NULL,
  "source_reference" TEXT,
  "requested_by_id" UUID,
  "related_video_id" UUID,
  "status" "IngestionJobStatus" NOT NULL DEFAULT 'PENDING',
  "attempt_count" INTEGER NOT NULL DEFAULT 0,
  "error_message" TEXT,
  "started_at" TIMESTAMPTZ(6),
  "finished_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ingestion_jobs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "processing_logs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "video_id" UUID NOT NULL,
  "job_name" TEXT NOT NULL,
  "level" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "metadata_json" JSONB,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "processing_logs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "provider_sync_runs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "provider_name" TEXT NOT NULL,
  "started_at" TIMESTAMPTZ(6) NOT NULL,
  "finished_at" TIMESTAMPTZ(6),
  "status" "IngestionJobStatus" NOT NULL DEFAULT 'PENDING',
  "records_seen" INTEGER NOT NULL DEFAULT 0,
  "records_created" INTEGER NOT NULL DEFAULT 0,
  "records_updated" INTEGER NOT NULL DEFAULT 0,
  "error_message" TEXT,
  CONSTRAINT "provider_sync_runs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "related_videos_cache" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "video_id" UUID NOT NULL,
  "related_video_id" UUID NOT NULL,
  "score" DOUBLE PRECISION NOT NULL,
  "source" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "related_videos_cache_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "videos_slug_key" ON "videos"("slug");
CREATE UNIQUE INDEX "video_tags_video_id_normalized_tag_key" ON "video_tags"("video_id", "normalized_tag");
CREATE UNIQUE INDEX "video_metrics_video_id_key" ON "video_metrics"("video_id");
CREATE UNIQUE INDEX "collections_slug_key" ON "collections"("slug");
CREATE UNIQUE INDEX "collection_videos_collection_id_video_id_key" ON "collection_videos"("collection_id", "video_id");
CREATE UNIQUE INDEX "related_videos_cache_video_id_related_video_id_key" ON "related_videos_cache"("video_id", "related_video_id");

CREATE INDEX "videos_status_idx" ON "videos"("status");
CREATE INDEX "videos_published_status_published_at_id_idx" ON "videos"("published", "status", "published_at" DESC, "id" DESC);
CREATE INDEX "videos_source_type_idx" ON "videos"("source_type");
CREATE INDEX "videos_created_at_idx" ON "videos"("created_at" DESC);
CREATE INDEX "videos_deleted_at_idx" ON "videos"("deleted_at");
CREATE INDEX "videos_checksum_sha256_idx" ON "videos"("checksum_sha256");
CREATE INDEX "videos_trending_score_published_at_id_idx" ON "videos"("trending_score" DESC, "published_at" DESC, "id" DESC);
CREATE INDEX "video_tags_normalized_tag_idx" ON "video_tags"("normalized_tag");
CREATE INDEX "collection_videos_collection_id_position_idx" ON "collection_videos"("collection_id", "position");

ALTER TABLE "videos"
  ADD CONSTRAINT "videos_owner_id_fkey"
  FOREIGN KEY ("owner_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "videos"
  ADD CONSTRAINT "videos_uploaded_by_id_fkey"
  FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "video_tags"
  ADD CONSTRAINT "video_tags_video_id_fkey"
  FOREIGN KEY ("video_id") REFERENCES "videos"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "video_metrics"
  ADD CONSTRAINT "video_metrics_video_id_fkey"
  FOREIGN KEY ("video_id") REFERENCES "videos"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "collections"
  ADD CONSTRAINT "collections_cover_video_id_fkey"
  FOREIGN KEY ("cover_video_id") REFERENCES "videos"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "collection_videos"
  ADD CONSTRAINT "collection_videos_collection_id_fkey"
  FOREIGN KEY ("collection_id") REFERENCES "collections"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "collection_videos"
  ADD CONSTRAINT "collection_videos_video_id_fkey"
  FOREIGN KEY ("video_id") REFERENCES "videos"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ingestion_jobs"
  ADD CONSTRAINT "ingestion_jobs_requested_by_id_fkey"
  FOREIGN KEY ("requested_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ingestion_jobs"
  ADD CONSTRAINT "ingestion_jobs_related_video_id_fkey"
  FOREIGN KEY ("related_video_id") REFERENCES "videos"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "processing_logs"
  ADD CONSTRAINT "processing_logs_video_id_fkey"
  FOREIGN KEY ("video_id") REFERENCES "videos"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "related_videos_cache"
  ADD CONSTRAINT "related_videos_cache_video_id_fkey"
  FOREIGN KEY ("video_id") REFERENCES "videos"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "related_videos_cache"
  ADD CONSTRAINT "related_videos_cache_related_video_id_fkey"
  FOREIGN KEY ("related_video_id") REFERENCES "videos"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
