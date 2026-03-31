import { computeSha256, probeVideo } from "@video-feed/media";
import { determineAspectRatioBucket } from "@video-feed/shared";

import type { ExtractMetadataJobPayload } from "../jobs";

export async function extractMetadataProcessor(job: { data: ExtractMetadataJobPayload }) {
  const metadata = await probeVideo(job.data.inputPath);
  const checksumSha256 = await computeSha256(job.data.inputPath);

  return {
    ...metadata,
    aspectRatio: metadata.width && metadata.height ? metadata.width / metadata.height : null,
    aspectRatioBucket: determineAspectRatioBucket(metadata.width, metadata.height),
    checksumSha256,
  };
}
