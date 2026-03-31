import { getRelatedVideos } from "@video-feed/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const related = await getRelatedVideos(id);
  return Response.json({
    items: related,
  });
}
