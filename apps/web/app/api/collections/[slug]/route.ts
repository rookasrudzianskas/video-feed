import { getCollectionBySlug } from "@video-feed/db";
import { jsonError } from "@video-feed/shared";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    return jsonError("NOT_FOUND", "Collection not found", 404);
  }

  return Response.json(collection);
}
