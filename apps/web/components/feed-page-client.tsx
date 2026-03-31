"use client";

import { useEffect, useMemo, useRef } from "react";

import type { FeedResponse } from "@video-feed/db";

import { FeedFilters } from "@/components/feed-filters";
import { SearchBar } from "@/components/search-bar";
import { VideoGrid } from "@/components/video-grid";
import { useInfiniteFeed, type FeedQueryState } from "@/hooks/useInfiniteFeed";

export function FeedPageClient({
  initialData,
  query,
}: {
  initialData: FeedResponse;
  query: FeedQueryState;
}) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const feedQuery = useInfiniteFeed(initialData, query);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target?.isIntersecting && feedQuery.hasNextPage && !feedQuery.isFetchingNextPage) {
          void feedQuery.fetchNextPage();
        }
      },
      { rootMargin: "320px" },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [feedQuery]);

  const items = useMemo(
    () => feedQuery.data?.pages.flatMap((page) => page.items) ?? initialData.items,
    [feedQuery.data, initialData.items],
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <SearchBar placeholder="Search hooks, categories, source labels, tags" />
          <div className="glass-panel gradient-stroke flex items-center justify-between px-5 py-4">
            <div>
              <div className="quiet-label">Current stream</div>
              <div className="mt-1 text-lg font-semibold text-slate-900">
                {items.length} references loaded
              </div>
            </div>
            <div className="text-right text-sm text-slate-500">
              {query.sort === "trending" ? "Sorted by trend velocity" : "Sorted by newest publish date"}
            </div>
          </div>
        </div>
        <FeedFilters />
      </div>
      <VideoGrid items={items} />
      {feedQuery.isFetchingNextPage ? (
        <div className="grid grid-cols-2 gap-6 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="glass-panel aspect-[9/14] animate-pulse rounded-[32px] bg-white/65" key={index} />
          ))}
        </div>
      ) : null}
      {!feedQuery.hasNextPage ? (
        <div className="glass-panel px-6 py-5 text-center text-sm text-slate-600">You’ve reached the end of the current feed.</div>
      ) : null}
      <div ref={sentinelRef} />
    </div>
  );
}
