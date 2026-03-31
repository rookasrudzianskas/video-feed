import { prisma } from "@video-feed/db";

import { indexVideoDocument } from "./index-video";

export async function syncAllVideosToSearch() {
  const videos = await prisma.video.findMany({
    select: { id: true },
  });

  for (const video of videos) {
    await indexVideoDocument(video.id);
  }
}
