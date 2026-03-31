import { computeTrendingScore } from "./trending";

describe("computeTrendingScore", () => {
  it("weights saves and recreate clicks above views", () => {
    const score = computeTrendingScore({
      views: 100,
      detailOpens: 40,
      saves: 10,
      recreateClicks: 5,
      publishedAt: new Date("2026-03-31T10:00:00.000Z"),
      now: new Date("2026-03-31T12:00:00.000Z"),
    });

    expect(score).toBeGreaterThan(100);
  });
});
