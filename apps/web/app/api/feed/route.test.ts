import { vi } from "vitest";

const getFeedPage = vi.fn();

vi.mock("@video-feed/db", () => ({
  getFeedPage,
}));

import { GET } from "./route";

describe("GET /api/feed", () => {
  it("returns paginated feed JSON", async () => {
    getFeedPage.mockResolvedValue({
      items: [
        {
          id: "1",
          slug: "video-1",
          title: "Video 1",
          thumbnailUrl: null,
          previewUrl: null,
          durationMs: 10_000,
          tags: ["ugc"],
          sourceType: "UPLOAD",
          sourceLabel: "Upload",
        },
      ],
      nextCursor: "cursor-1",
    });

    const response = await GET(new Request("http://localhost/api/feed?limit=24"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.nextCursor).toBe("cursor-1");
    expect(getFeedPage).toHaveBeenCalled();
  });
});
