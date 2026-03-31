import { computeTrendingScore } from "@video-feed/shared";

import { prisma } from "../client";

type MetricKind = "views" | "saves" | "recreateClicks" | "detailOpens" | "shares";

export async function incrementMetric(videoId: string, kind: MetricKind) {
  const updated = await prisma.videoMetrics.upsert({
    where: { videoId },
    create: {
      videoId,
      [kind]: 1n,
    },
    update: {
      [kind]: {
        increment: 1,
      },
    },
  });

  const video = await prisma.video.findUnique({
    where: { id: videoId },
    select: {
      publishedAt: true,
    },
  });

  await prisma.video.update({
    where: { id: videoId },
    data: {
      trendingScore: computeTrendingScore({
        views: Number(updated.views),
        detailOpens: Number(updated.detailOpens),
        saves: Number(updated.saves),
        recreateClicks: Number(updated.recreateClicks),
        publishedAt: video?.publishedAt,
      }),
    },
  });

  return updated;
}

export async function recomputeTrendingScores() {
  const rows = await prisma.video.findMany({
    where: { deletedAt: null },
    include: {
      metrics: true,
    },
  });

  await Promise.all(
    rows.map((video) =>
      prisma.video.update({
        where: { id: video.id },
        data: {
          trendingScore: computeTrendingScore({
            views: Number(video.metrics?.views ?? 0n),
            detailOpens: Number(video.metrics?.detailOpens ?? 0n),
            saves: Number(video.metrics?.saves ?? 0n),
            recreateClicks: Number(video.metrics?.recreateClicks ?? 0n),
            publishedAt: video.publishedAt,
          }),
        },
      }),
    ),
  );
}
