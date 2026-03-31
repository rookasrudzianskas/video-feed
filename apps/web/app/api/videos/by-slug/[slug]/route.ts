import { getVideoBySlug } from "@video-feed/db";
import { jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const publishedVideo = await getVideoBySlug(slug, false);

  if (publishedVideo) {
    return Response.json(publishedVideo);
  }

  const authResult = await requireApiRole("VIEWER");
  if (authResult instanceof Response) {
    return authResult;
  }

  const video = await getVideoBySlug(slug, true);
  if (!video) {
    return jsonError("NOT_FOUND", "Video not found", 404);
  }

  return Response.json(video);
}
