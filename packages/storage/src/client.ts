import { S3Client } from "@aws-sdk/client-s3";

import { parseBaseServerEnv } from "@video-feed/shared";

let cachedClient: S3Client | undefined;

export function createStorageClient(): S3Client {
  if (cachedClient) {
    return cachedClient;
  }

  const env = parseBaseServerEnv();

  cachedClient = new S3Client({
    region: env.S3_REGION,
    endpoint: env.S3_ENDPOINT,
    forcePathStyle: true,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
  });

  return cachedClient;
}
