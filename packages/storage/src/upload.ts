import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { createReadStream } from "node:fs";
import { writeFile } from "node:fs/promises";

import { parseBaseServerEnv } from "@video-feed/shared";

import { createStorageClient } from "./client";

export async function putObjectFromBuffer(
  key: string,
  buffer: Buffer,
  contentType: string,
  cacheControl = "public, max-age=31536000, immutable",
) {
  const env = parseBaseServerEnv();

  await createStorageClient().send(
    new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: cacheControl,
    }),
  );
}

export async function putObjectFromFile(
  key: string,
  filePath: string,
  contentType: string,
  cacheControl = "public, max-age=31536000, immutable",
) {
  const env = parseBaseServerEnv();

  await createStorageClient().send(
    new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
      Body: createReadStream(filePath),
      ContentType: contentType,
      CacheControl: cacheControl,
    }),
  );
}

export async function deleteObject(key: string) {
  const env = parseBaseServerEnv();

  await createStorageClient().send(
    new DeleteObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
    }),
  );
}

export async function headObject(key: string) {
  const env = parseBaseServerEnv();

  return createStorageClient().send(
    new HeadObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
    }),
  );
}

export async function objectExists(key: string): Promise<boolean> {
  try {
    await headObject(key);
    return true;
  } catch {
    return false;
  }
}

export async function downloadObjectToFile(key: string, filePath: string) {
  const env = parseBaseServerEnv();
  const response = await createStorageClient().send(
    new GetObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
    }),
  );

  const bytes = Buffer.from(await response.Body!.transformToByteArray());
  await writeFile(filePath, bytes);
}
