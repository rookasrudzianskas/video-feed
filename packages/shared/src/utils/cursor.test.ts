import { decodeFeedCursor, encodeFeedCursor } from "./cursor";

describe("feed cursor", () => {
  it("encodes and decodes latest cursors", () => {
    const cursor = encodeFeedCursor({
      kind: "latest",
      publishedAt: "2026-03-31T10:00:00.000Z",
      id: "1e3a2f30-94b4-4d8a-b3af-7acb0de2284f",
    });

    expect(decodeFeedCursor(cursor)).toEqual({
      kind: "latest",
      publishedAt: "2026-03-31T10:00:00.000Z",
      id: "1e3a2f30-94b4-4d8a-b3af-7acb0de2284f",
    });
  });

  it("encodes and decodes trending cursors", () => {
    const cursor = encodeFeedCursor({
      kind: "trending",
      trendingScore: 14.2,
      publishedAt: "2026-03-31T10:00:00.000Z",
      id: "3533f2bf-1794-4e47-bac9-f2b9a4efadf7",
    });

    expect(decodeFeedCursor(cursor)).toEqual({
      kind: "trending",
      trendingScore: 14.2,
      publishedAt: "2026-03-31T10:00:00.000Z",
      id: "3533f2bf-1794-4e47-bac9-f2b9a4efadf7",
    });
  });
});
