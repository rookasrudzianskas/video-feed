import { runFfmpeg } from "./ffmpeg";

export async function normalizeVideo(inputPath: string, outputPath: string) {
  await runFfmpeg([
    "-i",
    inputPath,
    "-vf",
    "scale='min(1080,iw)':-2:force_original_aspect_ratio=decrease",
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "22",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    outputPath,
  ]);
}
