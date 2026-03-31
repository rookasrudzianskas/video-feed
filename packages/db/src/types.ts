import type { Prisma } from "@prisma/client";

export const feedVideoSelect = {
  id: true,
  slug: true,
  title: true,
  durationMs: true,
  sourceType: true,
  sourceName: true,
  cdnUrlThumbnail: true,
  cdnUrlPreview: true,
  publishedAt: true,
  trendingScore: true,
  tags: {
    select: {
      tag: true,
    },
  },
} satisfies Prisma.VideoSelect;

export type FeedVideoRecord = Prisma.VideoGetPayload<{
  select: typeof feedVideoSelect;
}>;

export const videoDetailInclude = {
  tags: {
    select: {
      tag: true,
    },
  },
  metrics: true,
  collections: {
    include: {
      collection: true,
    },
    orderBy: {
      position: "asc",
    },
  },
} satisfies Prisma.VideoInclude;

export type VideoDetailRecord = Prisma.VideoGetPayload<{
  include: typeof videoDetailInclude;
}>;
