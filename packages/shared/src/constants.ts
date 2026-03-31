export const ROLE_VALUES = ["ADMIN", "EDITOR", "VIEWER"] as const;
export const VIDEO_STATUS_VALUES = ["QUEUED", "PROCESSING", "READY", "FAILED", "REJECTED"] as const;
export const SOURCE_TYPE_VALUES = ["UPLOAD", "MANUAL", "PROVIDER", "CREATOR_SUBMISSION"] as const;
export const LICENSE_TYPE_VALUES = ["OWNED", "LICENSED", "USER_SUBMITTED", "PARTNER_PROVIDED", "UNKNOWN"] as const;
export const VIDEO_VISIBILITY_VALUES = ["PRIVATE", "UNLISTED", "PUBLIC"] as const;
export const ASPECT_RATIO_BUCKET_VALUES = ["PORTRAIT", "LANDSCAPE", "SQUARE", "OTHER"] as const;
export const INGESTION_JOB_STATUS_VALUES = ["PENDING", "RUNNING", "SUCCEEDED", "FAILED", "CANCELLED"] as const;
export const FEED_SORT_VALUES = ["latest", "trending"] as const;
export const DURATION_BUCKET_VALUES = ["SHORT", "MEDIUM", "LONG"] as const;

export const DEFAULT_FEED_LIMIT = 24;
export const MAX_FEED_LIMIT = 48;
export const MAX_TAGS_PER_VIDEO = 16;
