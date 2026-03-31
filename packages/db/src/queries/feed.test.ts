import { isVideoIncludedInDurationBucket } from "./feed";

describe("feed query helpers", () => {
  it("matches short videos", () => {
    expect(isVideoIncludedInDurationBucket(10_000, "SHORT")).toBe(true);
    expect(isVideoIncludedInDurationBucket(20_000, "SHORT")).toBe(false);
  });

  it("matches medium videos", () => {
    expect(isVideoIncludedInDurationBucket(20_000, "MEDIUM")).toBe(true);
    expect(isVideoIncludedInDurationBucket(70_000, "MEDIUM")).toBe(false);
  });

  it("matches long videos", () => {
    expect(isVideoIncludedInDurationBucket(70_000, "LONG")).toBe(true);
  });
});
