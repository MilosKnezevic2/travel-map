export type PlaceStatus = "planned" | "visited" | "wishlist";
export type PlaceType = "city" | "lake" | "mountain";

export type SampleTrip = {
  categoryKey: string;
  durationDays: number;
  highlightKeys: readonly [string, string, string];
  titleKey: string;
};

export type SamplePlace = {
  categoryKey: string;
  coordinates: readonly [longitude: number, latitude: number];
  id: "sample-gruener-see" | "sample-schafberg" | "sample-vienna";
  nameKey: string;
  noteKey: string;
  regionKey: string;
  status: PlaceStatus;
  trip?: SampleTrip;
  type: PlaceType;
};

export const samplePlaces: readonly SamplePlace[] = [
  {
    categoryKey: "sample.places.vienna.category",
    coordinates: [16.3738, 48.2082],
    id: "sample-vienna",
    nameKey: "sample.places.vienna.name",
    noteKey: "sample.places.vienna.note",
    regionKey: "sample.places.vienna.region",
    status: "visited",
    trip: {
      categoryKey: "sample.places.vienna.category",
      durationDays: 3,
      highlightKeys: [
        "sample.places.vienna.highlight1",
        "sample.places.vienna.highlight2",
        "sample.places.vienna.highlight3",
      ],
      titleKey: "sample.places.vienna.tripTitle",
    },
    type: "city",
  },
  {
    categoryKey: "sample.places.schafberg.category",
    coordinates: [13.4344, 47.7761],
    id: "sample-schafberg",
    nameKey: "sample.places.schafberg.name",
    noteKey: "sample.places.schafberg.note",
    regionKey: "sample.places.schafberg.region",
    status: "planned",
    trip: {
      categoryKey: "sample.places.schafberg.category",
      durationDays: 1,
      highlightKeys: [
        "sample.places.schafberg.highlight1",
        "sample.places.schafberg.highlight2",
        "sample.places.schafberg.highlight3",
      ],
      titleKey: "sample.places.schafberg.tripTitle",
    },
    type: "mountain",
  },
  {
    categoryKey: "sample.places.gruenerSee.category",
    coordinates: [15.0557, 47.5416],
    id: "sample-gruener-see",
    nameKey: "sample.places.gruenerSee.name",
    noteKey: "sample.places.gruenerSee.note",
    regionKey: "sample.places.gruenerSee.region",
    status: "wishlist",
    type: "lake",
  },
] as const;

export function findSamplePlace(placeId: string | null) {
  return samplePlaces.find((place) => place.id === placeId) ?? null;
}
