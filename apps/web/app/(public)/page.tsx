import { getFeedPage } from "@video-feed/db";
import { FeedQuerySchema } from "@video-feed/shared";

import { FeedPageClient } from "@/components/feed-page-client";
import { PublicHeader } from "@/components/public-header";
import { Badge } from "@/components/ui/badge";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = FeedQuerySchema.parse({
    cursor: typeof params.cursor === "string" ? params.cursor : undefined,
    limit: typeof params.limit === "string" ? params.limit : undefined,
    sourceType: typeof params.sourceType === "string" ? params.sourceType : undefined,
    tag: typeof params.tag === "string" ? params.tag : undefined,
    collection: typeof params.collection === "string" ? params.collection : undefined,
    aspectRatio: typeof params.aspectRatio === "string" ? params.aspectRatio : undefined,
    durationBucket: typeof params.durationBucket === "string" ? params.durationBucket : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
  });

  const initialData = await getFeedPage(query);
  const featured = initialData.items.slice(0, 3);

  return (
    <main className="public-shell mx-auto max-w-[88rem] px-4 py-6 sm:px-6 lg:px-8">
      <PublicHeader />
      <section className="mb-10 grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_420px]">
        <div className="glass-panel gradient-stroke relative overflow-hidden p-7 sm:p-10">
          <div className="absolute -right-14 top-10 h-36 w-36 rounded-full bg-[radial-gradient(circle,_rgba(255,186,92,0.7),_transparent_70%)] blur-2xl" />
          <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-slate-300/70 to-transparent" />
          <div className="space-y-6">
            <div className="editorial-kicker">Endless inspiration library</div>
            <div className="space-y-4">
              <h1 className="editorial-title max-w-4xl text-5xl leading-none md:text-7xl">
                Build your next campaign from a sharper archive of approved <span className="italic text-primary">video references</span>.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
                Every clip is uploaded, normalized, and served from your own stack. The result feels fast like an endless social feed, but stays clean on rights, storage, and operations.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Badge>Cursor feed</Badge>
              <Badge>Internal CDN delivery</Badge>
              <Badge>Admin review workflow</Badge>
            </div>
            <div className="grid gap-4 pt-4 sm:grid-cols-3">
              <div className="rounded-[24px] bg-slate-950 px-5 py-4 text-white">
                <div className="quiet-label text-white/65">Loaded now</div>
                <div className="mt-2 text-3xl font-semibold">{initialData.items.length}</div>
              </div>
              <div className="rounded-[24px] bg-white/72 px-5 py-4">
                <div className="quiet-label">Default page size</div>
                <div className="mt-2 text-3xl font-semibold text-slate-950">24</div>
              </div>
              <div className="rounded-[24px] bg-white/72 px-5 py-4">
                <div className="quiet-label">Feed model</div>
                <div className="mt-2 text-3xl font-semibold text-slate-950">Cursor</div>
              </div>
            </div>
          </div>
        </div>
        <aside className="grid gap-4">
          {featured.map((item, index) => (
            <div className="glass-panel gradient-stroke overflow-hidden p-3" key={item.id}>
              <div className="grid grid-cols-[92px_1fr] gap-4">
                <div className={`relative overflow-hidden rounded-[20px] ${index === 0 ? "aspect-[4/5]" : "aspect-[4/4.4]"}`}>
                  {item.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt={item.title} className="h-full w-full object-cover" src={item.thumbnailUrl} />
                  ) : (
                    <div className="h-full w-full bg-slate-200" />
                  )}
                </div>
                <div className="flex min-w-0 flex-col justify-between py-1">
                  <div>
                    <div className="quiet-label">Featured #{index + 1}</div>
                    <div className="mt-2 line-clamp-2 text-lg font-semibold leading-tight text-slate-900">{item.title}</div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.tags.slice(0, 2).map((tag) => (
                      <Badge className="bg-white/75" key={tag}>
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </aside>
      </section>
      <FeedPageClient
        initialData={initialData}
        query={{
          sourceType: query.sourceType,
          tag: query.tag,
          collection: query.collection,
          aspectRatio: query.aspectRatio,
          durationBucket: query.durationBucket,
          sort: query.sort,
        }}
      />
    </main>
  );
}
