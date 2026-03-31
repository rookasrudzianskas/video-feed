import { prisma } from "@video-feed/db";
import { determineDurationBucket } from "@video-feed/shared";

import { ensureVideoIndex } from "./client";

export async function indexVideoDocument(videoId: string) {
  const video = await prisma.video.findUnique({
    where: { id: videoId },
    include: {
      tags: true,
      collections: {
        include: {
          collection: true,
        },
      },
    },
  });

  if (!video) {
    return;
  }

  const index = await ensureVideoIndex();

  await index.addDocuments([
    {
      id: video.id,
      slug: video.slug,
      title: video.title,
      description: video.description ?? "",
      tags: video.tags.map((tag) => tag.tag),
      source_type: video.sourceType,
      source_name: video.sourceName ?? "",
      published: video.published,
      published_at: video.publishedAt?.toISOString() ?? null,
      aspect_ratio_bucket: video.aspectRatioBucket,
      duration_ms: video.durationMs,
      duration_bucket: determineDurationBucket(video.durationMs),
      thumbnail_url: video.cdnUrlThumbnail,
      preview_url: video.cdnUrlPreview,
      trending_score: video.trendingScore,
      created_at: video.createdAt.toISOString(),
      collection_names: video.collections.map((entry) => entry.collection.name),
    },
  ]);
}
