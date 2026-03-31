import { MeiliSearch } from "meilisearch";

import { parseBaseServerEnv } from "@video-feed/shared";

let cachedClient: MeiliSearch | undefined;

export function createSearchClient() {
  if (cachedClient) {
    return cachedClient;
  }

  const env = parseBaseServerEnv();
  cachedClient = new MeiliSearch({
    host: env.MEILISEARCH_URL,
    apiKey: env.MEILISEARCH_API_KEY,
  });

  return cachedClient;
}

export const VIDEO_INDEX_NAME = "videos";

export async function ensureVideoIndex() {
  const client = createSearchClient();
  const index = client.index(VIDEO_INDEX_NAME);

  await client.createIndex(VIDEO_INDEX_NAME, { primaryKey: "id" }).catch(() => undefined);
  await index.updateSearchableAttributes(["title", "description", "tags", "source_name", "source_type", "collection_names"]);
  await index.updateFilterableAttributes(["source_type", "published", "aspect_ratio_bucket", "tags", "duration_bucket", "created_at", "published_at"]);
  await index.updateSortableAttributes(["published_at", "trending_score", "created_at"]);

  return index;
}
