import { getFeedPage } from "@video-feed/db";
import { FeedQuerySchema, jsonError } from "@video-feed/shared";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = FeedQuerySchema.parse({
      cursor: searchParams.get("cursor") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sourceType: searchParams.get("sourceType") ?? undefined,
      tag: searchParams.get("tag") ?? undefined,
      collection: searchParams.get("collection") ?? undefined,
      aspectRatio: searchParams.get("aspectRatio") ?? undefined,
      durationBucket: searchParams.get("durationBucket") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
    });

    const data = await getFeedPage(query);
    return Response.json(data);
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid feed query", 400);
  }
}
