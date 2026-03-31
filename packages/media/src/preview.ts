import { probeVideo } from "./ffprobe";
import { runFfmpeg } from "./ffmpeg";

export async function generatePreview(inputPath: string, outputPath: string, startMs?: number) {
  const metadata = await probeVideo(inputPath);
  const durationSeconds = metadata.durationMs ? metadata.durationMs / 1000 : 8;
  const previewDuration = Math.max(4, Math.min(8, durationSeconds));
  const startSeconds = startMs
    ? startMs / 1000
    : Math.max(0.2, Math.min(durationSeconds * 0.2, Math.max(0.2, durationSeconds - previewDuration)));

  await runFfmpeg([
    "-ss",
    `${startSeconds}`,
    "-i",
    inputPath,
    "-t",
    `${previewDuration}`,
    "-an",
    "-vf",
    "scale='min(720,iw)':-2:force_original_aspect_ratio=decrease",
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "28",
    "-movflags",
    "+faststart",
    outputPath,
  ]);

  return {
    startMs: Math.round(startSeconds * 1000),
  };
}
