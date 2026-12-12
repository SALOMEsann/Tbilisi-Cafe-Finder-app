
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  getCafeReviews,
  addReview,
  updateReview,
  deleteReview,
} from "./reviewsService";

describe("Reviews API Service", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("retrieves reviews for a cafe", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        count: 1,
        results: [
          {
            review_id: 2,
            rating: 5,
            review_text: "Great coffee!",
            is_own_review: true,
          },
        ],
      }),
    });

    const data = await getCafeReviews(1, "test-token");

    expect(data.count).toBe(1);
    expect(data.results[0].review_id).toBe(2);
    expect(data.results[0].is_own_review).toBe(true);

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/cafes/1/reviews/",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: "Token test-token",
        }),
      })
    );
  });

  it("submits a review", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        review_id: 2,
        rating: 5,
        review_text: "Great coffee!",
      }),
    });

    await addReview("test-token", 1, 5, "Great coffee!");

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/cafes/1/reviews/",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          rating: 5,
          review_text: "Great coffee!",
        }),
        headers: expect.objectContaining({
          Authorization: "Token test-token",
        }),
      })
    );
  });

  it("updates an existing review", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        review_id: 2,
        rating: 4,
        review_text: "Good coffee!",
      }),
    });

    const data = await updateReview("test-token", 2, {
      rating: 4,
      review_text: "Good coffee!",
    });

    expect(data.rating).toBe(4);

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/cafes/reviews/2/",
      expect.objectContaining({
        method: "PATCH",
        headers: expect.objectContaining({
          Authorization: "Token test-token",
        }),
      })
    );
  });

  it("deletes a review", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 204,
    });

    const data = await deleteReview("test-token", 2);

    expect(data).toBeNull();

    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/cafes/reviews/2/",
      expect.objectContaining({
        method: "DELETE",
        headers: expect.objectContaining({
          Authorization: "Token test-token",
        }),
      })
    );
  });

  it("handles API errors", async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({
        error: "You have already reviewed this cafe.",
      }),
    });

    await expect(
      addReview("test-token", 1, 5, "Another review")
    ).rejects.toThrow(
      "You have already reviewed this cafe."
    );
  });
});
