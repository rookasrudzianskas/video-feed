import { mkdir } from "node:fs/promises";
import path from "node:path";

import { generatePoster, generateThumbnail } from "@video-feed/media";

import type { ThumbnailJobPayload } from "../jobs";

export async function generateThumbnailProcessor(job: { data: ThumbnailJobPayload }) {
  await mkdir(job.data.workspacePath, { recursive: true });

  const thumbPath = path.join(job.data.workspacePath, "thumb.webp");
  const posterPath = path.join(job.data.workspacePath, "poster.jpg");

  await generateThumbnail(job.data.inputPath, thumbPath);
  await generatePoster(job.data.inputPath, posterPath);

  return {
    thumbPath,
    posterPath,
  };
}
