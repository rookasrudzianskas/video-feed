import IORedis from "ioredis";

import { parseBaseServerEnv } from "@video-feed/shared";

let cachedConnection: IORedis | undefined;

export function getRedisConnection() {
  if (cachedConnection) {
    return cachedConnection;
  }

  const env = parseBaseServerEnv();
  cachedConnection = new IORedis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
  });

  return cachedConnection;
}
