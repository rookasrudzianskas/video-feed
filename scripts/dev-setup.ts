import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { ensureVideoIndex } from "@video-feed/search";
import { parseBaseServerEnv } from "@video-feed/shared";

const execFileAsync = promisify(execFile);

async function checkBinary(name: string) {
  await execFileAsync(name, ["-version"]);
}

async function main() {
  parseBaseServerEnv();
  await Promise.all([checkBinary(process.env.FFMPEG_PATH ?? "ffmpeg"), checkBinary(process.env.FFPROBE_PATH ?? "ffprobe")]);
  await ensureVideoIndex();
  console.log("Environment parsed, ffmpeg binaries found, and search index ensured.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
