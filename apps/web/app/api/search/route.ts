import { ensureVideoIndex } from "@video-feed/search";
import { SearchQuerySchema, jsonError } from "@video-feed/shared";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = SearchQuerySchema.parse({
      q: searchParams.get("q") ?? "",
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sourceType: searchParams.get("sourceType") ?? undefined,
      tag: searchParams.get("tag") ?? undefined,
      aspectRatio: searchParams.get("aspectRatio") ?? undefined,
      durationBucket: searchParams.get("durationBucket") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
    });

    const index = await ensureVideoIndex();
    const filters = [
      query.sourceType ? `source_type = "${query.sourceType}"` : null,
      query.tag ? `tags = "${query.tag}"` : null,
      query.aspectRatio ? `aspect_ratio_bucket = "${query.aspectRatio}"` : null,
      query.durationBucket ? `duration_bucket = "${query.durationBucket}"` : null,
      "published = true",
    ].filter(Boolean) as string[];

    const result = await index.search(query.q, {
      filter: filters,
      limit: query.limit,
      offset: (query.page - 1) * query.limit,
      sort: query.sort === "trending" ? ["trending_score:desc", "published_at:desc"] : ["published_at:desc"],
    });

    return Response.json({
      hits: result.hits,
      total: result.estimatedTotalHits ?? result.hits.length,
      page: query.page,
      totalPages: Math.max(1, Math.ceil((result.estimatedTotalHits ?? result.hits.length) / query.limit)),
    });
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid search query", 400);
  }
}
