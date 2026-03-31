import { incrementMetric } from "@video-feed/db";
import { MetricBodySchema, jsonError } from "@video-feed/shared";

import { parseJsonBody } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request, MetricBodySchema);
    const result = await incrementMetric(body.videoId, "recreateClicks");
    return Response.json(result);
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid metric request", 400);
  }
}
