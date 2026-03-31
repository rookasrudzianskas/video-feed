import { rm } from "node:fs/promises";

import type { CleanupJobPayload } from "../jobs";

export async function cleanupProcessor(job: { data: CleanupJobPayload }) {
  if (job.data.workspacePath) {
    await rm(job.data.workspacePath, { recursive: true, force: true });
  }
}
