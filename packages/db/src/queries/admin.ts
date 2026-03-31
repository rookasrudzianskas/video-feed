import { prisma } from "../client";

export async function getAdminDashboardSummary() {
  const [totalVideos, queued, processing, readyUnpublished, published, failed] = await Promise.all([
    prisma.video.count({ where: { deletedAt: null } }),
    prisma.video.count({ where: { deletedAt: null, status: "QUEUED" } }),
    prisma.video.count({ where: { deletedAt: null, status: "PROCESSING" } }),
    prisma.video.count({ where: { deletedAt: null, status: "READY", published: false } }),
    prisma.video.count({ where: { deletedAt: null, published: true, status: "READY" } }),
    prisma.video.count({ where: { deletedAt: null, status: "FAILED" } }),
  ]);

  return {
    totalVideos,
    queued,
    processing,
    readyUnpublished,
    published,
    failed,
  };
}

export async function getAdminVideos(input: {
  status?: "QUEUED" | "PROCESSING" | "READY" | "FAILED" | "REJECTED";
  published?: boolean;
  sourceType?: "UPLOAD" | "MANUAL" | "PROVIDER" | "CREATOR_SUBMISSION";
  tag?: string;
  search?: string;
  page: number;
  limit: number;
}) {
  const where = {
    deletedAt: null,
    status: input.status,
    published: input.published,
    sourceType: input.sourceType,
    ...(input.tag
      ? {
          tags: {
            some: {
              normalizedTag: input.tag.toLowerCase(),
            },
          },
        }
      : {}),
    ...(input.search
      ? {
          OR: [
            { title: { contains: input.search, mode: "insensitive" as const } },
            { sourceName: { contains: input.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.video.findMany({
      where,
      include: {
        tags: true,
      },
      orderBy: [{ createdAt: "desc" }],
      skip: (input.page - 1) * input.limit,
      take: input.limit,
    }),
    prisma.video.count({ where }),
  ]);

  return {
    items,
    total,
    page: input.page,
    totalPages: Math.max(1, Math.ceil(total / input.limit)),
  };
}

export async function getAdminVideoById(id: string) {
  return prisma.video.findUnique({
    where: { id },
    include: {
      tags: true,
      metrics: true,
      processingLogs: {
        orderBy: { createdAt: "desc" },
        take: 100,
      },
      collections: {
        include: {
          collection: true,
        },
      },
    },
  });
}

export async function getProcessingLogs(videoId: string) {
  return prisma.processingLog.findMany({
    where: { videoId },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}
