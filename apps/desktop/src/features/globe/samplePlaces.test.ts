import { describe, expect, test } from "vitest";
import { findSamplePlace, samplePlaces } from "./samplePlaces";

describe("sample place fixtures", () => {
  test("provides one clearly isolated example for every map status", () => {
    expect(samplePlaces).toHaveLength(3);
    expect(samplePlaces.map((place) => place.status).sort()).toEqual([
      "planned",
      "visited",
      "wishlist",
    ]);
    expect(samplePlaces.every((place) => place.id.startsWith("sample-"))).toBe(true);
    expect(new Set(samplePlaces.map((place) => place.id)).size).toBe(samplePlaces.length);
  });

  test("keeps every marker inside valid WGS84 coordinate bounds", () => {
    for (const place of samplePlaces) {
      const [longitude, latitude] = place.coordinates;

      expect(longitude).toBeGreaterThanOrEqual(-180);
      expect(longitude).toBeLessThanOrEqual(180);
      expect(latitude).toBeGreaterThanOrEqual(-90);
      expect(latitude).toBeLessThanOrEqual(90);
    }
  });

  test("models trip-linked and standalone sample places", () => {
    expect(findSamplePlace("sample-vienna")?.trip?.durationDays).toBe(3);
    expect(findSamplePlace("sample-schafberg")?.trip?.durationDays).toBe(1);
    expect(findSamplePlace("sample-gruener-see")?.trip).toBeUndefined();
  });

  test("returns null instead of fabricating an unknown place", () => {
    expect(findSamplePlace("unknown-place")).toBeNull();
    expect(findSamplePlace(null)).toBeNull();
  });
});
