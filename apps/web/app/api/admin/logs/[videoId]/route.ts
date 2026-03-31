import { getProcessingLogs } from "@video-feed/db";

import { requireApiRole } from "@/lib/auth";

export async function GET(_: Request, { params }: { params: Promise<{ videoId: string }> }) {
  const authResult = await requireApiRole("VIEWER");
  if (authResult instanceof Response) {
    return authResult;
  }

  const { videoId } = await params;
  const logs = await getProcessingLogs(videoId);
  return Response.json({ items: logs });
}
