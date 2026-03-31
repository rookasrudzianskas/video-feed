import { rerunProcessing } from "@video-feed/db";
import { enqueueIngestVideo } from "@video-feed/queue";
import { RerunVideoBodySchema, jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";
import { parseJsonBody } from "@/lib/api";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const { id } = await params;
    const body = await parseJsonBody(request, RerunVideoBodySchema);
    const video = await rerunProcessing(id, body.reason);

    await enqueueIngestVideo({
      videoId: video.id,
      sourceType: video.sourceType,
      sourcePayload: {
        storageKey: video.storageKeyOriginal,
        originalFilename: `${video.slug}.mp4`,
      },
      initiatedBy: authResult.user.id,
    });

    return Response.json(video);
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid rerun request", 400);
  }
}
