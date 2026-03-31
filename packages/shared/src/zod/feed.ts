import { z } from "zod";

import {
  ASPECT_RATIO_BUCKET_VALUES,
  DEFAULT_FEED_LIMIT,
  DURATION_BUCKET_VALUES,
  FEED_SORT_VALUES,
  MAX_FEED_LIMIT,
  SOURCE_TYPE_VALUES,
} from "../constants";

export const LatestFeedCursorSchema = z.object({
  kind: z.literal("latest"),
  publishedAt: z.string().datetime(),
  id: z.string().uuid(),
});

export const TrendingFeedCursorSchema = z.object({
  kind: z.literal("trending"),
  trendingScore: z.number(),
  publishedAt: z.string().datetime(),
  id: z.string().uuid(),
});

export const FeedCursorSchema = z.discriminatedUnion("kind", [
  LatestFeedCursorSchema,
  TrendingFeedCursorSchema,
]);

export type FeedCursor = z.infer<typeof FeedCursorSchema>;

export const FeedQuerySchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(MAX_FEED_LIMIT).default(DEFAULT_FEED_LIMIT),
  sourceType: z.enum(SOURCE_TYPE_VALUES).optional(),
  tag: z.string().trim().min(1).max(64).optional(),
  collection: z.string().trim().min(1).max(128).optional(),
  aspectRatio: z.enum(ASPECT_RATIO_BUCKET_VALUES).optional(),
  durationBucket: z.enum(DURATION_BUCKET_VALUES).optional(),
  sort: z.enum(FEED_SORT_VALUES).default("latest"),
});

export const SearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(200).default(""),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(24),
  sourceType: z.enum(SOURCE_TYPE_VALUES).optional(),
  tag: z.string().trim().min(1).max(64).optional(),
  aspectRatio: z.enum(ASPECT_RATIO_BUCKET_VALUES).optional(),
  durationBucket: z.enum(DURATION_BUCKET_VALUES).optional(),
  sort: z.enum(FEED_SORT_VALUES).default("latest"),
});
