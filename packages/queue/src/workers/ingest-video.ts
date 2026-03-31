import { tmpdir } from "node:os";
import path from "node:path";
import { mkdir, stat, writeFile } from "node:fs/promises";

import { prisma, updateVideoMetadata } from "@video-feed/db";
import { putObjectFromBuffer } from "@video-feed/storage";

import type { IngestVideoJobPayload } from "../jobs";
import { enqueueProcessVideo } from "../queues";

function getRawStorageKey(sourceType: string, videoId: string, extension: string): string {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `raw/${sourceType.toLowerCase()}/${yyyy}/${mm}/${videoId}/original.${extension}`;
}

function inferExtensionFromFilename(filename: string): string {
  const parsed = path.extname(filename).replace(".", "").toLowerCase();
  return parsed || "mp4";
}

export async function ingestVideoProcessor(job: { data: IngestVideoJobPayload }) {
  const video = await prisma.video.findUnique({
    where: { id: job.data.videoId },
  });

  if (!video) {
    throw new Error(`Video ${job.data.videoId} not found`);
  }

  const approvedDownloadUrl = typeof job.data.sourcePayload.approvedDownloadUrl === "string" ? job.data.sourcePayload.approvedDownloadUrl : undefined;
  const originalFilename =
    (typeof job.data.sourcePayload.originalFilename === "string" && job.data.sourcePayload.originalFilename) ||
    `${video.slug}.mp4`;

  let storageKey = video.storageKeyOriginal ?? "";

  if (!storageKey && approvedDownloadUrl) {
    const extension = inferExtensionFromFilename(originalFilename);
    storageKey = getRawStorageKey(video.sourceType, video.id, extension);
    const workspacePath = path.join(tmpdir(), `video-feed-ingest-${video.id}`);
    const tempFile = path.join(workspacePath, `download.${extension}`);

    await mkdir(workspacePath, { recursive: true });

    const response = await fetch(approvedDownloadUrl);
    if (!response.ok) {
      throw new Error(`Failed to download provider asset: ${response.status}`);
    }

    const bytes = Buffer.from(await response.arrayBuffer());
    await writeFile(tempFile, bytes);
    const fileStat = await stat(tempFile);

    await putObjectFromBuffer(storageKey, bytes, video.mimeType ?? "video/mp4");
    await updateVideoMetadata(video.id, {
      status: "QUEUED",
    });
    await prisma.video.update({
      where: { id: video.id },
      data: {
        storageKeyOriginal: storageKey,
        fileSizeBytes: BigInt(fileStat.size),
      },
    });
  }

  if (!storageKey) {
    throw new Error(`Video ${video.id} has no original storage key`);
  }

  await enqueueProcessVideo({
    videoId: video.id,
    storageKey,
    originalFilename,
    mimeType: video.mimeType ?? undefined,
  });
}
