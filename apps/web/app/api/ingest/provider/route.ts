import { createVideoFromIngestion } from "@video-feed/db";
import { enqueueIngestVideo } from "@video-feed/queue";
import { ProviderIngestBodySchema, jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";
import { parseJsonBody } from "@/lib/api";

export async function POST(request: Request) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const body = await parseJsonBody(request, ProviderIngestBodySchema);

    const video = await createVideoFromIngestion({
      title: body.title,
      description: body.description,
      sourceType: "PROVIDER",
      sourceName: body.providerName,
      sourceReference: body.providerAssetId,
      attributionUrl: body.attributionUrl,
      externalId: body.providerAssetId,
      licenseType: body.licenseType,
      uploadedById: authResult.user.id,
      visibility: body.visibility,
      tags: body.tags,
      requestedById: authResult.user.id,
      sourcePayloadJson: {
        approvedDownloadUrl: body.approvedDownloadUrl,
        providerAssetId: body.providerAssetId,
        providerName: body.providerName,
      },
    });

    await enqueueIngestVideo({
      videoId: video.id,
      sourceType: "PROVIDER",
      sourcePayload: {
        approvedDownloadUrl: body.approvedDownloadUrl,
        originalFilename: `${body.providerAssetId}.mp4`,
      },
      initiatedBy: authResult.user.id,
    });

    return Response.json({
      id: video.id,
      status: video.status,
    });
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid provider ingest request", 400);
  }
}
