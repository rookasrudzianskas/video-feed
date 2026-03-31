import { Prisma } from "@prisma/client";

import { prisma } from "../client";
import { videoDetailInclude } from "../types";

export async function getVideoById(id: string, includeUnpublished = false) {
  return prisma.video.findFirst({
    where: {
      id,
      deletedAt: null,
      ...(includeUnpublished ? {} : { published: true, status: "READY" }),
    },
    include: videoDetailInclude,
  });
}

export async function getVideoBySlug(slug: string, includeUnpublished = false) {
  return prisma.video.findFirst({
    where: {
      slug,
      deletedAt: null,
      ...(includeUnpublished ? {} : { published: true, status: "READY" }),
    },
    include: videoDetailInclude,
  });
}

export async function getCollectionBySlug(slug: string) {
  return prisma.collection.findFirst({
    where: {
      slug,
      published: true,
    },
    include: {
      coverVideo: true,
      videos: {
        include: {
          video: {
            include: {
              tags: true,
            },
          },
        },
        orderBy: {
          position: "asc",
        },
      },
    },
  });
}

export async function getRelatedVideos(videoId: string, limit = 12) {
  const current = await prisma.video.findUnique({
    where: { id: videoId },
    include: {
      tags: true,
      collections: true,
    },
  });

  if (!current) {
    return [];
  }

  const tagValues = current.tags.map((tag) => tag.normalizedTag);
  const collectionIds = current.collections.map((entry) => entry.collectionId);
  const relatedClauses = [
    tagValues.length
      ? {
          tags: {
            some: {
              normalizedTag: {
                in: tagValues,
              },
            },
          },
        }
      : undefined,
    current.aspectRatioBucket
      ? {
          aspectRatioBucket: current.aspectRatioBucket,
        }
      : undefined,
    collectionIds.length
      ? {
          collections: {
            some: {
              collectionId: {
                in: collectionIds,
              },
            },
          },
        }
      : undefined,
  ].filter(Boolean) as Prisma.VideoWhereInput[];

  return prisma.video.findMany({
    where: {
      id: { not: videoId },
      published: true,
      status: "READY",
      deletedAt: null,
      ...(relatedClauses.length > 0 ? { OR: relatedClauses } : {}),
    },
    include: {
      tags: true,
    },
    orderBy: [{ trendingScore: "desc" }, { publishedAt: "desc" }],
    take: limit,
  });
}
