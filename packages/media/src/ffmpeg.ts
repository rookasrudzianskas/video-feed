import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { parseBaseServerEnv } from "@video-feed/shared";

const execFileAsync = promisify(execFile);

export async function runFfmpeg(args: string[]) {
  const env = parseBaseServerEnv();
  await execFileAsync(env.FFMPEG_PATH, ["-y", ...args]);
}
