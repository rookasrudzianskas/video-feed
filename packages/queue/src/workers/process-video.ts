import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { prisma, createProcessingLog, updateProcessingState } from "@video-feed/db";
import { computePerceptualHash, generatePreview, normalizeVideo } from "@video-feed/media";
import { downloadObjectToFile, getPublicUrl, objectExists, putObjectFromFile } from "@video-feed/storage";

import type { ProcessVideoJobPayload } from "../jobs";
import { cleanupQueue, enqueueIndexVideo } from "../queues";
import { extractMetadataProcessor } from "./extract-metadata";
import { generateThumbnailProcessor } from "./generate-thumbnail";

function inferInputExtension(filename: string): string {
  return path.extname(filename).replace(".", "") || "mp4";
}

export async function processVideoProcessor(job: { data: ProcessVideoJobPayload }) {
  const video = await prisma.video.findUnique({
    where: { id: job.data.videoId },
  });

  if (!video) {
    throw new Error(`Video ${job.data.videoId} not found`);
  }

  const workspacePath = path.join(tmpdir(), `video-feed-process-${video.id}`);
  await mkdir(workspacePath, { recursive: true });

  const inputPath = path.join(workspacePath, `input.${inferInputExtension(job.data.originalFilename)}`);
  const masterPath = path.join(workspacePath, "master.mp4");
  const previewPath = path.join(workspacePath, "preview.mp4");

  await createProcessingLog(video.id, "process-video", "info", "Starting video processing", {
    storageKey: job.data.storageKey,
  });

  await prisma.video.update({
    where: { id: video.id },
    data: {
      status: "PROCESSING",
      processingAttemptCount: {
        increment: 1,
      },
      processingError: null,
    },
  });

  try {
    if (!(await objectExists(job.data.storageKey))) {
      throw new Error(`Original object ${job.data.storageKey} does not exist`);
    }

    await downloadObjectToFile(job.data.storageKey, inputPath);

    const [metadata, thumbnailOutputs] = await Promise.all([
      extractMetadataProcessor({
        data: {
          videoId: video.id,
          inputPath,
        },
      }),
      generateThumbnailProcessor({
        data: {
          videoId: video.id,
          inputPath,
          workspacePath,
        },
      }),
    ]);

    await normalizeVideo(inputPath, masterPath);
    const previewOutput = await generatePreview(inputPath, previewPath);

    const processedPrefix = `processed/${video.id}`;
    const storageKeyMaster = `${processedPrefix}/master.mp4`;
    const storageKeyThumbnail = `${processedPrefix}/thumb.webp`;
    const storageKeyPoster = `${processedPrefix}/poster.jpg`;
    const storageKeyPreview = `${processedPrefix}/preview.mp4`;

    await Promise.all([
      putObjectFromFile(storageKeyMaster, masterPath, "video/mp4", "public, max-age=604800"),
      putObjectFromFile(storageKeyThumbnail, thumbnailOutputs.thumbPath, "image/webp"),
      putObjectFromFile(storageKeyPoster, thumbnailOutputs.posterPath, "image/jpeg"),
      putObjectFromFile(storageKeyPreview, previewPath, "video/mp4", "public, max-age=604800"),
    ]);

    const exactDuplicate = metadata.checksumSha256
      ? await prisma.video.findFirst({
          where: {
            id: { not: video.id },
            checksumSha256: metadata.checksumSha256,
            deletedAt: null,
          },
          select: { id: true },
        })
      : null;

    const perceptualHash = await computePerceptualHash();

    await updateProcessingState(video.id, {
      status: "READY",
      metadata: {
        durationMs: metadata.durationMs ?? undefined,
        width: metadata.width ?? undefined,
        height: metadata.height ?? undefined,
        fps: metadata.fps ?? undefined,
        aspectRatio: metadata.aspectRatio ?? undefined,
        aspectRatioBucket: metadata.aspectRatioBucket,
        audioPresent: metadata.audioPresent,
        checksumSha256: metadata.checksumSha256,
        mimeType: job.data.mimeType,
      },
      outputs: {
        storageKeyMaster,
        storageKeyThumbnail,
        storageKeyPoster,
        storageKeyPreview,
        cdnUrlMaster: getPublicUrl(storageKeyMaster),
        cdnUrlThumbnail: getPublicUrl(storageKeyThumbnail),
        cdnUrlPoster: getPublicUrl(storageKeyPoster),
        cdnUrlPreview: getPublicUrl(storageKeyPreview),
        previewStartMs: previewOutput.startMs,
      },
    });

    await prisma.video.update({
      where: { id: video.id },
      data: {
        perceptualHash: perceptualHash ?? undefined,
        moderationNotes: exactDuplicate
          ? `Potential duplicate detected: matches checksum of video ${exactDuplicate.id}`
          : video.moderationNotes,
      },
    });

    await createProcessingLog(video.id, "process-video", "info", "Video processing finished", {
      storageKeyMaster,
      storageKeyThumbnail,
      storageKeyPoster,
      storageKeyPreview,
    });

    await enqueueIndexVideo({
      videoId: video.id,
    });

    return {
      workspacePath,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown processing error";
    await updateProcessingState(video.id, {
      status: "FAILED",
      processingError: message,
    });
    await createProcessingLog(video.id, "process-video", "error", message);
    throw error;
  } finally {
    await cleanupQueue
      .add(
        "cleanup-temp",
        {
          workspacePath,
        },
        {
          removeOnComplete: 100,
          removeOnFail: 100,
        },
      )
      .catch(() => undefined);
  }
}
