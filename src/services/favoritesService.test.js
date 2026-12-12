
import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  getFavorites,
  addFavorite,
  removeFavorite,
} from "./favoritesService";

describe("Favorites API Service", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("retrieves favorites for an authenticated user", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        count: 1,
        results: [
          { cafe_id: 1, name: "Rustaveli Brew" },
        ],
      }),
    });

    const data = await getFavorites("test-token", "en");

    expect(data.count).toBe(1);
    expect(data.results[0].cafe_id).toBe(1);

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/favorites/?lang=en",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: "Token test-token",
        }),
      })
    );
  });

  it("adds a cafe to favorites", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        cafe_id: 1,
        created: true,
      }),
    });

    const data = await addFavorite("test-token", 1);

    expect(data.created).toBe(true);

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/favorites/",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ cafe_id: 1 }),
      })
    );
  });

  it("removes a cafe from favorites", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 204,
    });

    const data = await removeFavorite("test-token", 1);

    expect(data).toBeNull();

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/favorites/1/",
      expect.objectContaining({
        method: "DELETE",
      })
    );
  });

  it("rejects requests without authentication", async () => {
    await expect(
      getFavorites(null)
    ).rejects.toThrow(
      "You must be logged in to manage favorites."
    );

    expect(fetch).not.toHaveBeenCalled();
  });

  it("handles API errors", async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({
        error: "Server error",
      }),
    });

    await expect(
      getFavorites("test-token")
    ).rejects.toThrow("Server error");
  });
});
