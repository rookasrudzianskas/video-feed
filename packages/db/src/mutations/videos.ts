import type { LicenseType, SourceType, VideoStatus, VideoVisibility } from "@prisma/client";

import { slugify } from "@video-feed/shared";

import { prisma } from "../client";

type CreateVideoInput = {
  title: string;
  description?: string;
  sourceType: SourceType;
  sourceName?: string;
  sourceReference?: string;
  attributionUrl?: string;
  externalId?: string;
  licenseType: LicenseType;
  storageKeyOriginal?: string;
  mimeType?: string;
  fileSizeBytes?: bigint;
  uploadedById?: string;
  visibility?: VideoVisibility;
  tags?: string[];
  sourcePayloadJson: Record<string, unknown>;
  requestedById?: string;
};

async function generateUniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || "video";
  const existing = await prisma.video.count({
    where: {
      slug: {
        startsWith: base,
      },
    },
  });

  return existing === 0 ? base : `${base}-${existing + 1}`;
}

async function replaceTags(videoId: string, tags: string[]) {
  await prisma.videoTag.deleteMany({ where: { videoId } });

  if (tags.length === 0) {
    return;
  }

  await prisma.videoTag.createMany({
    data: tags.map((tag) => ({
      videoId,
      tag,
      normalizedTag: tag.toLowerCase(),
    })),
    skipDuplicates: true,
  });
}

export async function createVideoFromIngestion(input: CreateVideoInput) {
  const slug = await generateUniqueSlug(input.title);

  return prisma.$transaction(async (tx) => {
    const video = await tx.video.create({
      data: {
        slug,
        title: input.title,
        description: input.description,
        sourceType: input.sourceType,
        sourceName: input.sourceName,
        sourceReference: input.sourceReference,
        attributionUrl: input.attributionUrl,
        externalId: input.externalId,
        licenseType: input.licenseType,
        storageKeyOriginal: input.storageKeyOriginal,
        mimeType: input.mimeType,
        fileSizeBytes: input.fileSizeBytes,
        uploadedById: input.uploadedById,
        visibility: input.visibility ?? "PRIVATE",
        status: "QUEUED",
      },
    });

    await tx.videoMetrics.create({
      data: {
        videoId: video.id,
      },
    });

    if (input.tags && input.tags.length > 0) {
      await tx.videoTag.createMany({
        data: input.tags.map((tag) => ({
          videoId: video.id,
          tag,
          normalizedTag: tag.toLowerCase(),
        })),
      });
    }

    await tx.ingestionJob.create({
      data: {
        sourceType: input.sourceType,
        sourceName: input.sourceName,
        sourceReference: input.sourceReference,
        sourcePayloadJson: input.sourcePayloadJson,
        requestedById: input.requestedById,
        relatedVideoId: video.id,
        status: "PENDING",
      },
    });

    return video;
  });
}

export async function updateVideoMetadata(
  id: string,
  input: {
    title?: string;
    description?: string | null;
    attributionUrl?: string | null;
    moderationNotes?: string | null;
    tags?: string[];
    published?: boolean;
    visibility?: VideoVisibility;
    status?: VideoStatus;
  },
) {
  const data = {
    title: input.title,
    description: input.description,
    attributionUrl: input.attributionUrl,
    moderationNotes: input.moderationNotes,
    published: input.published,
    visibility: input.visibility,
    status: input.status,
  };

  const video = await prisma.video.update({
    where: { id },
    data,
  });

  if (input.tags) {
    await replaceTags(id, input.tags);
  }

  return video;
}

export async function publishVideo(id: string) {
  return prisma.video.update({
    where: { id },
    data: {
      published: true,
      visibility: "PUBLIC",
      publishedAt: new Date(),
      status: "READY",
    },
  });
}

export async function unpublishVideo(id: string) {
  return prisma.video.update({
    where: { id },
    data: {
      published: false,
      visibility: "PRIVATE",
    },
  });
}

export async function rejectVideo(id: string, moderationNotes?: string) {
  return prisma.video.update({
    where: { id },
    data: {
      published: false,
      status: "REJECTED",
      moderationNotes,
    },
  });
}

export async function rerunProcessing(id: string, reason?: string) {
  return prisma.$transaction(async (tx) => {
    const video = await tx.video.update({
      where: { id },
      data: {
        status: "QUEUED",
        processingError: null,
      },
    });

    await tx.ingestionJob.create({
      data: {
        sourceType: video.sourceType,
        sourceName: video.sourceName,
        sourceReference: video.sourceReference,
        sourcePayloadJson: {
          reason,
          rerun: true,
          storageKeyOriginal: video.storageKeyOriginal,
        },
        relatedVideoId: video.id,
        status: "PENDING",
      },
    });

    return video;
  });
}

export async function updateProcessingState(
  videoId: string,
  input: {
    status: VideoStatus;
    processingError?: string | null;
    processingAttemptCount?: number;
    metadata?: {
      durationMs?: number;
      width?: number;
      height?: number;
      fps?: number;
      aspectRatio?: number;
      aspectRatioBucket?: "PORTRAIT" | "LANDSCAPE" | "SQUARE" | "OTHER";
      audioPresent?: boolean;
      checksumSha256?: string;
      mimeType?: string;
      fileSizeBytes?: bigint;
    };
    outputs?: {
      storageKeyMaster?: string;
      storageKeyThumbnail?: string;
      storageKeyPoster?: string;
      storageKeyPreview?: string;
      cdnUrlMaster?: string;
      cdnUrlThumbnail?: string;
      cdnUrlPoster?: string;
      cdnUrlPreview?: string;
      previewStartMs?: number;
    };
  },
) {
  return prisma.video.update({
    where: { id: videoId },
    data: {
      status: input.status,
      processingError: input.processingError ?? undefined,
      processingAttemptCount: input.processingAttemptCount,
      durationMs: input.metadata?.durationMs,
      width: input.metadata?.width,
      height: input.metadata?.height,
      fps: input.metadata?.fps,
      aspectRatio: input.metadata?.aspectRatio,
      aspectRatioBucket: input.metadata?.aspectRatioBucket,
      audioPresent: input.metadata?.audioPresent,
      checksumSha256: input.metadata?.checksumSha256,
      mimeType: input.metadata?.mimeType,
      fileSizeBytes: input.metadata?.fileSizeBytes,
      storageKeyMaster: input.outputs?.storageKeyMaster,
      storageKeyThumbnail: input.outputs?.storageKeyThumbnail,
      storageKeyPoster: input.outputs?.storageKeyPoster,
      storageKeyPreview: input.outputs?.storageKeyPreview,
      cdnUrlMaster: input.outputs?.cdnUrlMaster,
      cdnUrlThumbnail: input.outputs?.cdnUrlThumbnail,
      cdnUrlPoster: input.outputs?.cdnUrlPoster,
      cdnUrlPreview: input.outputs?.cdnUrlPreview,
      previewStartMs: input.outputs?.previewStartMs,
    },
  });
}

export async function createProcessingLog(videoId: string, jobName: string, level: string, message: string, metadataJson?: unknown) {
  return prisma.processingLog.create({
    data: {
      videoId,
      jobName,
      level,
      message,
      metadataJson: metadataJson as object | undefined,
    },
  });
}
