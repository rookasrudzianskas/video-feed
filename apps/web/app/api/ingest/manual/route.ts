import { createVideoFromIngestion } from "@video-feed/db";
import { enqueueIngestVideo } from "@video-feed/queue";
import { ManualIngestBodySchema, jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";
import { parseJsonBody } from "@/lib/api";

export async function POST(request: Request) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const body = await parseJsonBody(request, ManualIngestBodySchema);

    const video = await createVideoFromIngestion({
      title: body.title,
      description: body.description,
      sourceType: body.sourceType,
      sourceName: body.sourceName,
      sourceReference: body.sourceReference,
      attributionUrl: body.attributionUrl,
      licenseType: body.licenseType,
      storageKeyOriginal: body.storageKey,
      mimeType: body.mimeType,
      fileSizeBytes: body.fileSizeBytes ? BigInt(body.fileSizeBytes) : undefined,
      uploadedById: authResult.user.id,
      visibility: body.visibility,
      tags: body.tags,
      requestedById: authResult.user.id,
      sourcePayloadJson: {
        storageKey: body.storageKey,
        originalFilename: body.originalFilename,
        mimeType: body.mimeType,
      },
    });

    await enqueueIngestVideo({
      videoId: video.id,
      sourceType: video.sourceType,
      sourcePayload: {
        storageKey: body.storageKey,
        originalFilename: body.originalFilename,
      },
      initiatedBy: authResult.user.id,
    });

    return Response.json({
      id: video.id,
      status: video.status,
    });
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid manual ingest request", 400);
  }
}
