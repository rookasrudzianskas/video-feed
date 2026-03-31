import { rejectVideo } from "@video-feed/db";
import { jsonError } from "@video-feed/shared";
import { z } from "zod";

import { requireApiRole } from "@/lib/auth";
import { parseJsonBody } from "@/lib/api";

const rejectSchema = z.object({
  moderationNotes: z.string().trim().max(2000).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const { id } = await params;
    const body = await parseJsonBody(request, rejectSchema);
    const video = await rejectVideo(id, body.moderationNotes);
    return Response.json(video);
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid reject request", 400);
  }
}
