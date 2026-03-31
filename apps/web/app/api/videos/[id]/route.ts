import { getVideoById } from "@video-feed/db";
import { jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const publishedVideo = await getVideoById(id, false);

  if (publishedVideo) {
    return Response.json(publishedVideo);
  }

  const authResult = await requireApiRole("VIEWER");
  if (authResult instanceof Response) {
    return authResult;
  }

  const video = await getVideoById(id, true);
  if (!video) {
    return jsonError("NOT_FOUND", "Video not found", 404);
  }

  return Response.json(video);
}
