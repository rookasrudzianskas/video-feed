import { indexVideoDocument } from "@video-feed/search";

import type { IndexVideoJobPayload } from "../jobs";

export async function indexVideoProcessor(job: { data: IndexVideoJobPayload }) {
  await indexVideoDocument(job.data.videoId);
}
