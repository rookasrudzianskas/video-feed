import { determineAspectRatioBucket, determineDurationBucket } from "./aspect-ratio";

describe("aspect ratio helpers", () => {
  it("classifies portrait videos", () => {
    expect(determineAspectRatioBucket(1080, 1920)).toBe("PORTRAIT");
  });

  it("classifies landscape videos", () => {
    expect(determineAspectRatioBucket(1920, 1080)).toBe("LANDSCAPE");
  });

  it("classifies square videos", () => {
    expect(determineAspectRatioBucket(1080, 1080)).toBe("SQUARE");
  });

  it("groups duration into buckets", () => {
    expect(determineDurationBucket(5_000)).toBe("SHORT");
    expect(determineDurationBucket(30_000)).toBe("MEDIUM");
    expect(determineDurationBucket(120_000)).toBe("LONG");
  });
});
