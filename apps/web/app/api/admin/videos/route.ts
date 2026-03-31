import { getAdminVideos } from "@video-feed/db";
import { AdminVideosQuerySchema } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";

export async function GET(request: Request) {
  const authResult = await requireApiRole("VIEWER");
  if (authResult instanceof Response) {
    return authResult;
  }

  const { searchParams } = new URL(request.url);
  const query = AdminVideosQuerySchema.parse({
    status: searchParams.get("status") ?? undefined,
    published: searchParams.get("published") ?? undefined,
    sourceType: searchParams.get("sourceType") ?? undefined,
    tag: searchParams.get("tag") ?? undefined,
    search: searchParams.get("search") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  const data = await getAdminVideos(query);
  return Response.json(data);
}
