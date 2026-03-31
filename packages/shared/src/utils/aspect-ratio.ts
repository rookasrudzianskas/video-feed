import type { AspectRatioBucket } from "../index";

export function determineAspectRatioBucket(width?: number | null, height?: number | null): AspectRatioBucket {
  if (!width || !height || width <= 0 || height <= 0) {
    return "OTHER";
  }

  const ratio = width / height;

  if (ratio >= 0.95 && ratio <= 1.05) {
    return "SQUARE";
  }

  if (ratio < 1) {
    return "PORTRAIT";
  }

  if (ratio > 1) {
    return "LANDSCAPE";
  }

  return "OTHER";
}

export function determineDurationBucket(durationMs?: number | null): "SHORT" | "MEDIUM" | "LONG" {
  if (!durationMs || durationMs <= 0) {
    return "SHORT";
  }

  if (durationMs < 15_000) {
    return "SHORT";
  }

  if (durationMs < 60_000) {
    return "MEDIUM";
  }

  return "LONG";
}
