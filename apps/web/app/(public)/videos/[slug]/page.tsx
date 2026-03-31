import { notFound } from "next/navigation";

import { getRelatedVideos, getVideoBySlug } from "@video-feed/db";

import { PublicHeader } from "@/components/public-header";
import { Badge } from "@/components/ui/badge";
import { VideoGrid } from "@/components/video-grid";
import { formatDuration, formatRelativeDate } from "@/lib/utils";

export default async function VideoDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const video = await getVideoBySlug(slug);

  if (!video) {
    notFound();
  }

  const related = await getRelatedVideos(video.id, 8);

  return (
    <main className="public-shell mx-auto max-w-[88rem] px-4 py-6 sm:px-6 lg:px-8">
      <PublicHeader />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,0.95fr)_420px]">
        <div className="glass-panel gradient-stroke overflow-hidden p-4">
          <div className="overflow-hidden rounded-[28px] bg-black shadow-[0_24px_50px_rgba(14,24,29,0.28)]">
            <video className="aspect-[9/14] w-full object-cover" controls poster={video.cdnUrlPoster ?? undefined} src={video.cdnUrlMaster ?? undefined} />
          </div>
        </div>
        <div className="space-y-5">
          <div className="glass-panel gradient-stroke p-7">
            <div className="quiet-label">{video.sourceName ?? video.sourceType}</div>
            <h1 className="editorial-title mt-3 text-5xl leading-none md:text-6xl">{video.title}</h1>
            <p className="mt-4 text-base leading-7 text-slate-600">{video.description ?? "No description provided."}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {video.tags.map((tag) => (
                <Badge key={tag.id}>#{tag.tag}</Badge>
              ))}
            </div>
          </div>
          <dl className="glass-panel gradient-stroke grid gap-3 p-6 sm:grid-cols-2">
            <div>
              <dt className="quiet-label">Duration</dt>
              <dd className="mt-1 text-lg font-semibold text-slate-900">{formatDuration(video.durationMs)}</dd>
            </div>
            <div>
              <dt className="quiet-label">Published</dt>
              <dd className="mt-1 text-lg font-semibold text-slate-900">{formatRelativeDate(video.publishedAt)}</dd>
            </div>
            <div>
              <dt className="quiet-label">License</dt>
              <dd className="mt-1 text-lg font-semibold text-slate-900">{video.licenseType}</dd>
            </div>
            <div>
              <dt className="quiet-label">Recreate brief</dt>
              <dd className="mt-1 text-sm font-medium leading-6 text-slate-700">Use the pacing, hook, framing, or shot transitions here as a brief for the next version.</dd>
            </div>
          </dl>
          <div className="glass-panel gradient-stroke p-6">
            <div className="quiet-label">Source attribution</div>
            {video.attributionUrl ? (
              <a className="mt-3 inline-flex text-base font-semibold text-primary underline-offset-4 hover:underline" href={video.attributionUrl} rel="noreferrer" target="_blank">
                View original approved source
              </a>
            ) : (
              <p className="mt-3 text-sm text-slate-600">This item is stored internally and does not expose an external attribution URL.</p>
            )}
          </div>
        </div>
      </div>
      <section className="mt-14 space-y-5">
        <div className="glass-panel gradient-stroke flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="quiet-label">Continue browsing</div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Related videos</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">Shared tags, collection overlap, and format similarity drive this first-pass related rail.</p>
        </div>
        <VideoGrid
          items={related.map((item) => ({
            id: item.id,
            slug: item.slug,
            title: item.title,
            thumbnailUrl: item.cdnUrlThumbnail,
            previewUrl: item.cdnUrlPreview,
            durationMs: item.durationMs,
            tags: item.tags.map((tag) => tag.tag),
            sourceType: item.sourceType,
            sourceLabel: item.sourceName ?? item.sourceType,
          }))}
        />
      </section>
    </main>
  );
}
