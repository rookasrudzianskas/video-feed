import { notFound } from "next/navigation";

import { getCollectionBySlug } from "@video-feed/db";

import { PublicHeader } from "@/components/public-header";
import { Badge } from "@/components/ui/badge";
import { VideoGrid } from "@/components/video-grid";

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    notFound();
  }

  return (
    <main className="public-shell mx-auto max-w-[88rem] px-4 py-6 sm:px-6 lg:px-8">
      <PublicHeader />
      <section className="glass-panel gradient-stroke mb-8 overflow-hidden p-7 sm:p-9">
        <div className="editorial-kicker">Collection</div>
        <div className="mt-5 grid gap-6 xl:grid-cols-[minmax(0,1fr)_260px]">
          <div>
            <h1 className="editorial-title text-5xl leading-none md:text-6xl">{collection.name}</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              {collection.description ?? "Curated references grouped by campaign or theme."}
            </p>
          </div>
          <div className="grid gap-3">
            <div className="rounded-[24px] bg-slate-950 px-5 py-4 text-white">
              <div className="quiet-label text-white/65">Included clips</div>
              <div className="mt-2 text-3xl font-semibold">{collection.videos.length}</div>
            </div>
            <div className="rounded-[24px] bg-white/75 px-5 py-4">
              <div className="quiet-label">Visibility</div>
              <div className="mt-2">
                <Badge>{collection.published ? "Published" : "Draft"}</Badge>
              </div>
            </div>
          </div>
        </div>
      </section>
      <VideoGrid
        items={collection.videos.map((entry) => ({
          id: entry.video.id,
          slug: entry.video.slug,
          title: entry.video.title,
          thumbnailUrl: entry.video.cdnUrlThumbnail,
          previewUrl: entry.video.cdnUrlPreview,
          durationMs: entry.video.durationMs,
          tags: entry.video.tags.map((tag) => tag.tag),
          sourceType: entry.video.sourceType,
          sourceLabel: entry.video.sourceName ?? entry.video.sourceType,
        }))}
      />
    </main>
  );
}
