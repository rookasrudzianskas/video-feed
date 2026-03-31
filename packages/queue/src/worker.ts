import { QueueEvents, Worker } from "bullmq";

import { parseBaseServerEnv } from "@video-feed/shared";

import { cleanupProcessor } from "./workers/cleanup";
import { indexVideoProcessor } from "./workers/index-video";
import { ingestVideoProcessor } from "./workers/ingest-video";
import { processVideoProcessor } from "./workers/process-video";
import { generateThumbnailProcessor } from "./workers/generate-thumbnail";
import { getRedisConnection } from "./redis";

const connection = getRedisConnection();

type WorkerProcessor = (job: unknown) => Promise<unknown> | unknown;

function createWorker(name: string, processor: WorkerProcessor) {
  const worker = new Worker(name, processor, {
    connection,
    concurrency: name === "processing" ? 2 : 8,
  });

  worker.on("failed", (job, error) => {
    console.error(`[${name}] job failed`, {
      jobId: job?.id,
      name: job?.name,
      error: error.message,
    });
  });

  return worker;
}

async function start() {
  parseBaseServerEnv();

  const workers = [
    createWorker("ingestion", ingestVideoProcessor),
    createWorker("processing", processVideoProcessor),
    createWorker("thumbnails", generateThumbnailProcessor),
    createWorker("indexing", indexVideoProcessor),
    createWorker("cleanup", cleanupProcessor),
  ];

  const events = [
    new QueueEvents("ingestion", { connection }),
    new QueueEvents("processing", { connection }),
    new QueueEvents("thumbnails", { connection }),
    new QueueEvents("indexing", { connection }),
    new QueueEvents("cleanup", { connection }),
  ];

  for (const event of events) {
    await event.waitUntilReady();
  }

  console.log("Worker runtime started");

  const stop = async () => {
    await Promise.all(events.map((event) => event.close()));
    await Promise.all(workers.map((worker) => worker.close()));
    await connection.quit();
    process.exit(0);
  };

  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

void start();
