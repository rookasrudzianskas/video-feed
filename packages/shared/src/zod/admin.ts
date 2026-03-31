import { z } from "zod";

import { INGESTION_JOB_STATUS_VALUES, SOURCE_TYPE_VALUES, VIDEO_STATUS_VALUES } from "../constants";

export const AdminVideosQuerySchema = z.object({
  status: z.enum(VIDEO_STATUS_VALUES).optional(),
  published: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  sourceType: z.enum(SOURCE_TYPE_VALUES).optional(),
  tag: z.string().trim().max(64).optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});

export const ProcessingLogsQuerySchema = z.object({
  videoId: z.string().uuid(),
});

export const CollectionBodySchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional(),
  published: z.boolean().default(false),
  coverVideoId: z.string().uuid().optional().nullable(),
});

export const CollectionVideoBodySchema = z.object({
  videoId: z.string().uuid(),
  position: z.number().int().min(0).default(0),
});

export const RerunVideoBodySchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export const IngestionStatusSchema = z.enum(INGESTION_JOB_STATUS_VALUES);
