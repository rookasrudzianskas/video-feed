import { addVideoToCollection } from "@video-feed/db";
import { CollectionVideoBodySchema, jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";
import { parseJsonBody } from "@/lib/api";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const { id } = await params;
    const body = await parseJsonBody(request, CollectionVideoBodySchema);
    const result = await addVideoToCollection(id, body.videoId, body.position);
    return Response.json(result);
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid collection video request", 400);
  }
}
