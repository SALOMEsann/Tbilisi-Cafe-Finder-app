import { describe, expect, it } from "vitest";

import { filterAndSortByDistance } from "./distanceUtils";

const cafes = [
  { id: 1, name: "Cafe A", distance_km: 0.8 },
  { id: 2, name: "Cafe B", distance_km: 4.2 },
  { id: 3, name: "Cafe C", distance_km: 2.5 },
  { id: 4, name: "Cafe D", distance_km: 7.1 },
  { id: 5, name: "Cafe E", distance_km: null },
];

describe("Distance filtering and sorting", () => {
  it("returns all cafes when no filter or sort is applied", () => {
    const results = filterAndSortByDistance(cafes);

    expect(results).toEqual(cafes);
  });

  it("filters cafes within 1 km", () => {
    const results = filterAndSortByDistance(cafes, 1);

    expect(results.map((cafe) => cafe.id)).toEqual([1]);
  });

  it("filters cafes within 3 km", () => {
    const results = filterAndSortByDistance(cafes, 3);

    expect(results.map((cafe) => cafe.id)).toEqual([
      1, 3,
    ]);
  });

  it("includes cafes exactly on the distance boundary", () => {
    const results = filterAndSortByDistance(
      [
        { id: 1, distance_km: 3 },
        { id: 2, distance_km: 3.1 },
      ],
      3
    );

    expect(results.map((cafe) => cafe.id)).toEqual([1]);
  });

  it("sorts cafes nearest first", () => {
    const results = filterAndSortByDistance(
      cafes,
      null,
      "nearest"
    );

    expect(results.map((cafe) => cafe.id)).toEqual([
      1, 3, 2, 4, 5,
    ]);
  });

  it("sorts cafes farthest first", () => {
    const results = filterAndSortByDistance(
      cafes,
      null,
      "farthest"
    );

    expect(results.map((cafe) => cafe.id)).toEqual([
      4, 2, 3, 1, 5,
    ]);
  });

  it("combines distance filtering and sorting", () => {
    const results = filterAndSortByDistance(
      cafes,
      5,
      "farthest"
    );

    expect(results.map((cafe) => cafe.id)).toEqual([
      2, 3, 1,
    ]);
  });

  it("excludes cafes with unavailable distances when filtering", () => {
    const results = filterAndSortByDistance(cafes, 5);

    expect(results.some((cafe) => cafe.id === 5)).toBe(
      false
    );
  });

  it("returns an empty list when no cafes match", () => {
    const results = filterAndSortByDistance(
      cafes,
      0.5
    );

    expect(results).toEqual([]);
  });

  it("does not mutate the original cafe list", () => {
    const originalOrder = cafes.map((cafe) => cafe.id);

    filterAndSortByDistance(cafes, null, "nearest");

    expect(cafes.map((cafe) => cafe.id)).toEqual(
      originalOrder
    );
  });

  it("handles invalid input safely", () => {
    expect(
      filterAndSortByDistance(null, 3)
    ).toEqual([]);

    expect(
      filterAndSortByDistance(undefined, 3)
    ).toEqual([]);
  });
});