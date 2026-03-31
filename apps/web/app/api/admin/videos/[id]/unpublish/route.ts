import { unpublishVideo } from "@video-feed/db";

import { requireApiRole } from "@/lib/auth";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  const { id } = await params;
  const video = await unpublishVideo(id);
  return Response.json(video);
}
