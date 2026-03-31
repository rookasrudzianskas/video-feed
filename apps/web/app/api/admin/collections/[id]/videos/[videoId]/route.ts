import { removeVideoFromCollection } from "@video-feed/db";

import { requireApiRole } from "@/lib/auth";

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string; videoId: string }> }) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  const { id, videoId } = await params;
  const result = await removeVideoFromCollection(id, videoId);
  return Response.json(result);
}
