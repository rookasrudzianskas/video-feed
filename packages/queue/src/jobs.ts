import type { SourceType } from "@prisma/client";

export type IngestVideoJobPayload = {
  videoId: string;
  sourceType: SourceType;
  sourcePayload: Record<string, unknown>;
  initiatedBy?: string;
};

export type ProcessVideoJobPayload = {
  videoId: string;
  storageKey: string;
  originalFilename: string;
  mimeType?: string;
};

export type ThumbnailJobPayload = {
  videoId: string;
  inputPath: string;
  workspacePath: string;
};

export type ExtractMetadataJobPayload = {
  videoId: string;
  inputPath: string;
};

export type IndexVideoJobPayload = {
  videoId: string;
};

export type CleanupJobPayload = {
  workspacePath?: string;
};
