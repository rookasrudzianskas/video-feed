import { getAdminVideos } from "@video-feed/db";
import { AdminVideosQuerySchema } from "@video-feed/shared";

import { ReviewTable } from "@/components/admin/review-table";

export default async function AdminVideosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = AdminVideosQuerySchema.parse({
    status: typeof params.status === "string" ? params.status : undefined,
    published: typeof params.published === "string" ? params.published : undefined,
    sourceType: typeof params.sourceType === "string" ? params.sourceType : undefined,
    tag: typeof params.tag === "string" ? params.tag : undefined,
    search: typeof params.search === "string" ? params.search : undefined,
    page: typeof params.page === "string" ? params.page : undefined,
    limit: typeof params.limit === "string" ? params.limit : undefined,
  });

  const result = await getAdminVideos(query);

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Moderation</div>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Videos</h1>
      </div>
      <ReviewTable result={result} />
    </div>
  );
}
