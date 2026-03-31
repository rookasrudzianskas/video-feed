import { upsertCollection } from "@video-feed/db";
import { CollectionBodySchema, jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";
import { parseJsonBody } from "@/lib/api";

export async function POST(request: Request) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const body = await parseJsonBody(request, CollectionBodySchema);
    const collection = await upsertCollection(body);
    return Response.json(collection);
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid collection request", 400);
  }
}
