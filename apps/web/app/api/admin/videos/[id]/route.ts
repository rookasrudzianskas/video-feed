import { getAdminVideoById, updateVideoMetadata } from "@video-feed/db";
import { UpdateVideoBodySchema, jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";
import { parseJsonBody } from "@/lib/api";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const authResult = await requireApiRole("VIEWER");
  if (authResult instanceof Response) {
    return authResult;
  }

  const { id } = await params;
  const video = await getAdminVideoById(id);
  if (!video) {
    return jsonError("NOT_FOUND", "Video not found", 404);
  }

  return Response.json(video);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const { id } = await params;
    const body = await parseJsonBody(request, UpdateVideoBodySchema);
    const video = await updateVideoMetadata(id, body);
    return Response.json(video);
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid update request", 400);
  }
}
