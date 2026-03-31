"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import type { FeedResponse } from "@video-feed/db";

import { fetchJson } from "@/lib/api";

export type FeedQueryState = {
  sourceType?: string;
  tag?: string;
  collection?: string;
  aspectRatio?: string;
  durationBucket?: string;
  sort?: string;
};

function buildFeedUrl(cursor: string | null, query: FeedQueryState) {
  const params = new URLSearchParams();

  if (cursor) {
    params.set("cursor", cursor);
  }

  Object.entries(query).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  return `/api/feed?${params.toString()}`;
}

export function useInfiniteFeed(initialData: FeedResponse, query: FeedQueryState) {
  return useInfiniteQuery({
    queryKey: ["feed", query],
    initialPageParam: null as string | null,
    initialData: {
      pageParams: [null],
      pages: [initialData],
    },
    queryFn: ({ pageParam }) => fetchJson<FeedResponse>(buildFeedUrl(pageParam, query)),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
