import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { parseBaseServerEnv } from "@video-feed/shared";

const execFileAsync = promisify(execFile);

type FfprobeJson = {
  format?: {
    duration?: string;
    bit_rate?: string;
    format_name?: string;
  };
  streams?: Array<{
    codec_type?: string;
    codec_name?: string;
    width?: number;
    height?: number;
    avg_frame_rate?: string;
  }>;
};

export type ProbeVideoResult = {
  durationMs: number | null;
  width: number | null;
  height: number | null;
  fps: number | null;
  codec: string | null;
  audioPresent: boolean;
  bitRate: number | null;
  containerFormat: string | null;
};

function parseFrameRate(value?: string): number | null {
  if (!value || value === "0/0") {
    return null;
  }

  const [numerator, denominator] = value.split("/").map(Number);
  if (!numerator || !denominator) {
    return null;
  }

  return Number((numerator / denominator).toFixed(2));
}

export async function probeVideo(inputPath: string): Promise<ProbeVideoResult> {
  const env = parseBaseServerEnv();
  const { stdout } = await execFileAsync(env.FFPROBE_PATH, [
    "-v",
    "error",
    "-print_format",
    "json",
    "-show_streams",
    "-show_format",
    inputPath,
  ]);

  const parsed = JSON.parse(stdout) as FfprobeJson;
  const videoStream = parsed.streams?.find((stream) => stream.codec_type === "video");
  const audioStream = parsed.streams?.find((stream) => stream.codec_type === "audio");

  return {
    durationMs: parsed.format?.duration ? Math.round(Number(parsed.format.duration) * 1000) : null,
    width: videoStream?.width ?? null,
    height: videoStream?.height ?? null,
    fps: parseFrameRate(videoStream?.avg_frame_rate),
    codec: videoStream?.codec_name ?? null,
    audioPresent: Boolean(audioStream),
    bitRate: parsed.format?.bit_rate ? Number(parsed.format.bit_rate) : null,
    containerFormat: parsed.format?.format_name ?? null,
  };
}
