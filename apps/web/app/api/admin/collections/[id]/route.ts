import { deleteCollection, upsertCollection } from "@video-feed/db";
import { CollectionBodySchema, jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";
import { parseJsonBody } from "@/lib/api";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const { id } = await params;
    const body = await parseJsonBody(request, CollectionBodySchema);
    const collection = await upsertCollection({
      id,
      ...body,
    });
    return Response.json(collection);
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid collection update", 400);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  const { id } = await params;
  const result = await deleteCollection(id);
  return Response.json(result);
}
