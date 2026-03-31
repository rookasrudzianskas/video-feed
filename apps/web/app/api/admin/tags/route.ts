import { prisma } from "@video-feed/db";

import { requireApiRole } from "@/lib/auth";

export async function GET() {
  const authResult = await requireApiRole("VIEWER");
  if (authResult instanceof Response) {
    return authResult;
  }

  const tags = await prisma.videoTag.groupBy({
    by: ["normalizedTag", "tag"],
    _count: {
      normalizedTag: true,
    },
    orderBy: {
      _count: {
        normalizedTag: "desc",
      },
    },
    take: 100,
  });

  return Response.json({
    items: tags.map((tag) => ({
      tag: tag.tag,
      normalizedTag: tag.normalizedTag,
      count: tag._count.normalizedTag,
    })),
  });
}
