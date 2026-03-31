import { determineAspectRatioBucket } from "@video-feed/shared";

import { runFfmpeg } from "./ffmpeg";
import { probeVideo } from "./ffprobe";

function getThumbSize(bucket: ReturnType<typeof determineAspectRatioBucket>) {
  switch (bucket) {
    case "PORTRAIT":
      return "540:960";
    case "LANDSCAPE":
      return "960:540";
    case "SQUARE":
      return "720:720";
    default:
      return "960:540";
  }
}

export async function generateThumbnail(inputPath: string, outputPath: string, captureMs?: number) {
  const metadata = await probeVideo(inputPath);
  const bucket = determineAspectRatioBucket(metadata.width, metadata.height);
  const captureSeconds = captureMs
    ? captureMs / 1000
    : Math.max(0.3, Math.min((metadata.durationMs ?? 1_000) * 0.2 / 1000, 8));

  await runFfmpeg([
    "-ss",
    `${captureSeconds}`,
    "-i",
    inputPath,
    "-frames:v",
    "1",
    "-vf",
    `scale=${getThumbSize(bucket)}:force_original_aspect_ratio=decrease`,
    "-c:v",
    "libwebp",
    "-quality",
    "85",
    outputPath,
  ]);
}

export async function generatePoster(inputPath: string, outputPath: string, captureMs?: number) {
  const metadata = await probeVideo(inputPath);
  const bucket = determineAspectRatioBucket(metadata.width, metadata.height);
  const captureSeconds = captureMs
    ? captureMs / 1000
    : Math.max(0.3, Math.min((metadata.durationMs ?? 1_000) * 0.2 / 1000, 8));

  await runFfmpeg([
    "-ss",
    `${captureSeconds}`,
    "-i",
    inputPath,
    "-frames:v",
    "1",
    "-vf",
    `scale=${getThumbSize(bucket)}:force_original_aspect_ratio=decrease`,
    "-q:v",
    "2",
    outputPath,
  ]);
}
