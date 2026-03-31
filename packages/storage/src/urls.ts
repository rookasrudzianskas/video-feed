import { parseBaseServerEnv } from "@video-feed/shared";

export function getPublicUrl(key: string): string {
  const env = parseBaseServerEnv();
  return new URL(key, env.S3_PUBLIC_BASE_URL.endsWith("/") ? env.S3_PUBLIC_BASE_URL : `${env.S3_PUBLIC_BASE_URL}/`).toString();
}
