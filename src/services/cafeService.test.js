import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { getNearbyCafes } from "./cafeService";

const coordinates = {
  latitude: 41.7151,
  longitude: 44.8271,
};

function mockCafeResponse(cafes) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: cafes }),
    })
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getNearbyCafes", () => {
  it("sends user coordinates and language to the API", async () => {
    mockCafeResponse([]);

    await getNearbyCafes(coordinates, "ka");

    expect(fetch).toHaveBeenCalledOnce();

    const url = new URL(fetch.mock.calls[0][0]);

    expect(url.searchParams.get("lang")).toBe("ka");

    expect(
      url.searchParams.get("user_latitude")
    ).toBe("41.7151");

    expect(
      url.searchParams.get("user_longitude")
    ).toBe("44.8271");
  });

  it("returns only cafes within 3 km", async () => {
    mockCafeResponse([
      {
        cafe_id: 1,
        name: "Nearby Cafe",
        latitude: "41.7151",
        longitude: "44.8271",
        distance_km: 1.2,
      },
      {
        cafe_id: 2,
        name: "Far Cafe",
        latitude: "41.7500",
        longitude: "44.8500",
        distance_km: 5.4,
      },
      {
        cafe_id: 3,
        name: "Boundary Cafe",
        latitude: "41.7200",
        longitude: "44.8300",
        distance_km: 3,
      },
    ]);

    const results = await getNearbyCafes(coordinates);

    expect(results).toHaveLength(2);
    expect(results.map((cafe) => cafe.id)).toEqual([
      1, 3,
    ]);
    expect(results[0].distance_km).toBe(1.2);
  });

  it("returns an empty list when no cafes are nearby", async () => {
    mockCafeResponse([
      {
        cafe_id: 1,
        name: "Distant Cafe",
        latitude: "41.8000",
        longitude: "44.9000",
        distance_km: 10,
      },
    ]);

    const results = await getNearbyCafes(coordinates);

    expect(results).toEqual([]);
  });

  it("rejects invalid coordinates", async () => {
    await expect(
      getNearbyCafes({
        latitude: 100,
        longitude: 44.8271,
      })
    ).rejects.toThrow("Valid user coordinates");

    await expect(
      getNearbyCafes(null)
    ).rejects.toThrow("Valid user coordinates");
  });

  it("rejects invalid radius values", async () => {
    await expect(
      getNearbyCafes(coordinates, "en", -3)
    ).rejects.toThrow("A valid nearby radius");
  });

  it("handles API failures", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      })
    );

    await expect(
      getNearbyCafes(coordinates)
    ).rejects.toThrow("Failed to fetch cafés");
  });
});