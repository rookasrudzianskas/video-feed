import { Queue } from "bullmq";

import { getRedisConnection } from "./redis";

const queueOptions = {
  connection: getRedisConnection(),
  defaultJobOptions: {
    attempts: 3,
    removeOnComplete: 1000,
    removeOnFail: 1000,
    backoff: {
      type: "exponential" as const,
      delay: 2_000,
    },
  },
};

export const ingestionQueue = new Queue("ingestion", queueOptions);
export const processingQueue = new Queue("processing", queueOptions);
export const thumbnailsQueue = new Queue("thumbnails", queueOptions);
export const indexingQueue = new Queue("indexing", queueOptions);
export const cleanupQueue = new Queue("cleanup", queueOptions);

export async function enqueueIngestVideo(payload: import("./jobs").IngestVideoJobPayload) {
  return ingestionQueue.add("ingest-video", payload, {
    jobId: payload.videoId,
  });
}

export async function enqueueProcessVideo(payload: import("./jobs").ProcessVideoJobPayload) {
  return processingQueue.add("process-video", payload, {
    jobId: payload.videoId,
  });
}

export async function enqueueIndexVideo(payload: import("./jobs").IndexVideoJobPayload) {
  return indexingQueue.add("index-video", payload, {
    jobId: payload.videoId,
  });
}
