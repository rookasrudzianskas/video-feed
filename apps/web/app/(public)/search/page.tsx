import Link from "next/link";

import { ensureVideoIndex } from "@video-feed/search";
import { SearchQuerySchema } from "@video-feed/shared";

import { PublicHeader } from "@/components/public-header";
import { Badge } from "@/components/ui/badge";
import { SearchBar } from "@/components/search-bar";

type SearchDocument = {
  id: string;
  slug: string;
  title: string;
  thumbnail_url: string | null;
  source_name: string;
  source_type: string;
  tags: string[];
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = SearchQuerySchema.parse({
    q: typeof params.q === "string" ? params.q : "",
    page: typeof params.page === "string" ? params.page : undefined,
    limit: typeof params.limit === "string" ? params.limit : undefined,
    sourceType: typeof params.sourceType === "string" ? params.sourceType : undefined,
    tag: typeof params.tag === "string" ? params.tag : undefined,
    aspectRatio: typeof params.aspectRatio === "string" ? params.aspectRatio : undefined,
    durationBucket: typeof params.durationBucket === "string" ? params.durationBucket : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
  });

  const index = await ensureVideoIndex();
  const result = query.q
    ? await index.search<SearchDocument>(query.q, {
        limit: query.limit,
        offset: (query.page - 1) * query.limit,
      })
    : { hits: [] as SearchDocument[] };

  return (
    <main className="public-shell mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <PublicHeader />
      <section className="glass-panel gradient-stroke overflow-hidden p-7 sm:p-9">
        <div className="editorial-kicker">Search the catalog</div>
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div>
            <h1 className="editorial-title text-5xl leading-none md:text-6xl">
              Find the exact <span className="italic text-primary">cut, hook, or category</span> you want to recreate.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Search spans titles, tags, source labels, descriptions, and collection names.
            </p>
          </div>
          <div className="grid gap-3">
            <div className="rounded-[24px] bg-slate-950 px-5 py-4 text-white">
              <div className="quiet-label text-white/65">Results</div>
              <div className="mt-2 text-3xl font-semibold">{result.hits.length}</div>
            </div>
            <div className="rounded-[24px] bg-white/75 px-5 py-4">
              <div className="quiet-label">Query</div>
              <div className="mt-2 line-clamp-2 text-lg font-semibold text-slate-900">{query.q || "Enter a search term"}</div>
            </div>
          </div>
        </div>
        <SearchBar className="mt-6" />
      </section>
      <section className="mt-8 grid gap-4">
        {result.hits.map((hit) => (
          <Link
            className="glass-panel gradient-stroke flex items-center gap-4 p-4 transition duration-300 hover:-translate-y-1"
            href={`/videos/${hit.slug}`}
            key={hit.id}
          >
            {hit.thumbnail_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={hit.title} className="h-32 w-24 rounded-[20px] object-cover" src={hit.thumbnail_url} />
            ) : (
              <div className="h-32 w-24 rounded-[20px] bg-slate-200" />
            )}
            <div className="min-w-0 space-y-3">
              <div className="quiet-label">{hit.source_name || hit.source_type}</div>
              <div className="text-2xl font-semibold tracking-tight text-slate-900">{hit.title}</div>
              <div className="flex flex-wrap gap-2">
                {hit.tags.slice(0, 4).map((tag) => (
                  <Badge className="bg-white/80" key={tag}>
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          </Link>
        ))}
        {query.q && result.hits.length === 0 ? (
          <div className="glass-panel border-dashed p-12 text-center text-slate-500">No videos matched that query.</div>
        ) : null}
      </section>
    </main>
  );
}
