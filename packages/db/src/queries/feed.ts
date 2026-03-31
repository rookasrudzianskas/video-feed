import { Prisma, type AspectRatioBucket, type SourceType } from "@prisma/client";

import {
  decodeFeedCursor,
  determineDurationBucket,
  encodeFeedCursor,
  type FeedCursor,
} from "@video-feed/shared";

import { prisma } from "../client";
import { feedVideoSelect, type FeedVideoRecord } from "../types";

type FeedQueryInput = {
  cursor?: string;
  limit: number;
  sourceType?: SourceType;
  tag?: string;
  collection?: string;
  aspectRatio?: AspectRatioBucket;
  durationBucket?: "SHORT" | "MEDIUM" | "LONG";
  sort: "latest" | "trending";
};

export type FeedItem = {
  id: string;
  slug: string;
  title: string;
  thumbnailUrl: string | null;
  previewUrl: string | null;
  durationMs: number | null;
  tags: string[];
  sourceType: SourceType;
  sourceLabel: string;
};

export type FeedResponse = {
  items: FeedItem[];
  nextCursor: string | null;
};

function buildBaseWhere(input: FeedQueryInput): Prisma.VideoWhereInput {
  return {
    published: true,
    publishedAt: {
      not: null,
    },
    status: "READY",
    deletedAt: null,
    sourceType: input.sourceType,
    aspectRatioBucket: input.aspectRatio,
    ...(input.tag
      ? {
          tags: {
            some: {
              normalizedTag: input.tag.toLowerCase(),
            },
          },
        }
      : {}),
    ...(input.collection
      ? {
          collections: {
            some: {
              collection: {
                slug: input.collection,
                published: true,
              },
            },
          },
        }
      : {}),
    ...(input.durationBucket
      ? {
          durationMs:
            input.durationBucket === "SHORT"
              ? { lt: 15_000 }
              : input.durationBucket === "MEDIUM"
                ? { gte: 15_000, lt: 60_000 }
                : { gte: 60_000 },
        }
      : {}),
  };
}

function buildCursorWhere(cursor: FeedCursor | undefined, sort: FeedQueryInput["sort"]): Prisma.VideoWhereInput | undefined {
  if (!cursor) {
    return undefined;
  }

  if (sort === "latest" && cursor.kind === "latest") {
    return {
      OR: [
        { publishedAt: { lt: new Date(cursor.publishedAt) } },
        {
          publishedAt: new Date(cursor.publishedAt),
          id: { lt: cursor.id },
        },
      ],
    };
  }

  if (sort === "trending" && cursor.kind === "trending") {
    return {
      OR: [
        { trendingScore: { lt: cursor.trendingScore } },
        {
          trendingScore: cursor.trendingScore,
          publishedAt: { lt: new Date(cursor.publishedAt) },
        },
        {
          trendingScore: cursor.trendingScore,
          publishedAt: new Date(cursor.publishedAt),
          id: { lt: cursor.id },
        },
      ],
    };
  }

  return undefined;
}

function formatFeedItem(video: FeedVideoRecord): FeedItem {
  return {
    id: video.id,
    slug: video.slug,
    title: video.title,
    thumbnailUrl: video.cdnUrlThumbnail ?? null,
    previewUrl: video.cdnUrlPreview ?? null,
    durationMs: video.durationMs ?? null,
    tags: video.tags.map((tag) => tag.tag),
    sourceType: video.sourceType,
    sourceLabel: video.sourceName ?? video.sourceType.replaceAll("_", " "),
  };
}

function createNextCursor(video: FeedVideoRecord, sort: FeedQueryInput["sort"]): string {
  if (sort === "trending") {
    return encodeFeedCursor({
      kind: "trending",
      trendingScore: video.trendingScore,
      publishedAt: (video.publishedAt ?? new Date()).toISOString(),
      id: video.id,
    });
  }

  return encodeFeedCursor({
    kind: "latest",
    publishedAt: (video.publishedAt ?? new Date()).toISOString(),
    id: video.id,
  });
}

export async function getFeedPage(input: FeedQueryInput): Promise<FeedResponse> {
  const decodedCursor = input.cursor ? decodeFeedCursor(input.cursor) : undefined;
  const baseWhere = buildBaseWhere(input);
  const cursorWhere = buildCursorWhere(decodedCursor, input.sort);

  const records = await prisma.video.findMany({
    where: {
      AND: [baseWhere, cursorWhere ?? {}],
    },
    select: feedVideoSelect,
    orderBy:
      input.sort === "trending"
        ? [{ trendingScore: "desc" }, { publishedAt: "desc" }, { id: "desc" }]
        : [{ publishedAt: "desc" }, { id: "desc" }],
    take: input.limit + 1,
  });

  const hasMore = records.length > input.limit;
  const pageItems = hasMore ? records.slice(0, input.limit) : records;
  const nextCursor = hasMore ? createNextCursor(pageItems.at(-1) as FeedVideoRecord, input.sort) : null;

  return {
    items: pageItems.map(formatFeedItem),
    nextCursor,
  };
}

export function isVideoIncludedInDurationBucket(durationMs: number | null | undefined, bucket?: FeedQueryInput["durationBucket"]): boolean {
  if (!bucket) {
    return true;
  }

  return determineDurationBucket(durationMs) === bucket;
}
