import { z } from "zod";

import {
  LICENSE_TYPE_VALUES,
  MAX_TAGS_PER_VIDEO,
  SOURCE_TYPE_VALUES,
  VIDEO_STATUS_VALUES,
  VIDEO_VISIBILITY_VALUES,
} from "../constants";

const tagSchema = z
  .string()
  .trim()
  .min(1)
  .max(32)
  .transform((value) => value.toLowerCase());

export const ManualIngestBodySchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(5000).optional(),
  storageKey: z.string().trim().min(1),
  originalFilename: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(1).max(100),
  fileSizeBytes: z.number().int().positive().optional(),
  sourceName: z.string().trim().max(120).optional(),
  sourceReference: z.string().trim().max(255).optional(),
  attributionUrl: z.string().url().optional(),
  licenseType: z.enum(LICENSE_TYPE_VALUES),
  sourceType: z.enum(SOURCE_TYPE_VALUES).default("UPLOAD"),
  tags: z.array(tagSchema).max(MAX_TAGS_PER_VIDEO).default([]),
  visibility: z.enum(VIDEO_VISIBILITY_VALUES).default("PRIVATE"),
});

export const ProviderIngestBodySchema = z.object({
  providerName: z.string().trim().min(1).max(120),
  providerAssetId: z.string().trim().min(1).max(255),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(5000).optional(),
  attributionUrl: z.string().url().optional(),
  licenseType: z.enum(LICENSE_TYPE_VALUES),
  tags: z.array(tagSchema).max(MAX_TAGS_PER_VIDEO).default([]),
  approvedDownloadUrl: z.string().url(),
  visibility: z.enum(VIDEO_VISIBILITY_VALUES).default("PRIVATE"),
});

export const UpdateVideoBodySchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(5000).optional().nullable(),
  attributionUrl: z.string().url().optional().nullable(),
  moderationNotes: z.string().trim().max(2000).optional().nullable(),
  tags: z.array(tagSchema).max(MAX_TAGS_PER_VIDEO).optional(),
  published: z.boolean().optional(),
  visibility: z.enum(VIDEO_VISIBILITY_VALUES).optional(),
  status: z.enum(VIDEO_STATUS_VALUES).optional(),
});

export const PresignUploadBodySchema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.string().trim().min(1).max(100),
});

export const MetricBodySchema = z.object({
  videoId: z.string().uuid(),
});
