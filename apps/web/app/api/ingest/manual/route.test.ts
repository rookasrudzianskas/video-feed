import { vi } from "vitest";

const createVideoFromIngestion = vi.fn();
const enqueueIngestVideo = vi.fn();
const requireApiRole = vi.fn();

vi.mock("@video-feed/db", () => ({
  createVideoFromIngestion,
}));

vi.mock("@video-feed/queue", () => ({
  enqueueIngestVideo,
}));

vi.mock("@/lib/auth", () => ({
  requireApiRole,
}));

import { POST } from "./route";

describe("POST /api/ingest/manual", () => {
  it("creates a queued ingest record and enqueues work", async () => {
    requireApiRole.mockResolvedValue({
      user: {
        id: "admin-user",
      },
    });

    createVideoFromIngestion.mockResolvedValue({
      id: "video-id",
      status: "QUEUED",
      sourceType: "UPLOAD",
    });

    const request = new Request("http://localhost/api/ingest/manual", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Example upload",
        storageKey: "raw/upload/2026/03/uuid/original.mp4",
        originalFilename: "original.mp4",
        mimeType: "video/mp4",
        licenseType: "OWNED",
        tags: ["ugc"],
      }),
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.id).toBe("video-id");
    expect(createVideoFromIngestion).toHaveBeenCalled();
    expect(enqueueIngestVideo).toHaveBeenCalled();
  });
});
