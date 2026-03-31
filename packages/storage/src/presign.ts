import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { parseBaseServerEnv } from "@video-feed/shared";

import { createStorageClient } from "./client";
import { getPublicUrl } from "./urls";

export async function getSignedUploadUrl(key: string, contentType: string) {
  const env = parseBaseServerEnv();
  const client = createStorageClient();
  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: key,
    ContentType: contentType,
    CacheControl: "public, max-age=31536000, immutable",
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: 60 * 10,
  });

  return {
    uploadUrl,
    storageKey: key,
    publicUrl: getPublicUrl(key),
  };
}
