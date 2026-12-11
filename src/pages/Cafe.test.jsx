import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { MemoryRouter } from "react-router";
import Cafe from "./Cafe";

const mocks = vi.hoisted(() => ({
  getCafes: vi.fn(),
  getNeighborhoods: vi.fn(),
}));

vi.mock("../services/cafeService", () => ({
  getCafes: mocks.getCafes,
  getNeighborhoods: mocks.getNeighborhoods,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
    i18n: { resolvedLanguage: "en" },
  }),
}));

vi.mock("../components/AmenityFilter", () => ({
  default: () => <div>Amenity filters</div>,
}));

vi.mock("../components/NeighborhoodFilter", () => ({
  default: ({ selectedNeighborhood, onChange }) => (
    <select
      aria-label="Neighborhood"
      value={selectedNeighborhood}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">All neighborhoods</option>
      <option value="Vake">Vake</option>
    </select>
  ),
}));

vi.mock("../components/PriceFilter", () => ({
  default: ({ selectedMaxPrice, onChange }) => (
    <select
      aria-label="Maximum price"
      value={selectedMaxPrice}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">Any price</option>
      <option value="1">$</option>
      <option value="2">$$</option>
      <option value="3">$$$</option>
    </select>
  ),
}));

function renderBrowsePage() {
  return render(
    <MemoryRouter>
      <Cafe />
    </MemoryRouter>
  );
}

function lastCafeRequest() {
  return mocks.getCafes.mock.lastCall;
}

beforeEach(() => {
  vi.clearAllMocks();

  mocks.getCafes.mockResolvedValue([]);
  mocks.getNeighborhoods.mockResolvedValue([]);
});

afterEach(() => {
  cleanup();
});

describe("Browse Cafes rating filtering", () => {
  it("uses Any rating by default", async () => {
    renderBrowsePage();

    const ratingSelect = screen.getByLabelText(
      "map.minimumRating"
    );

    expect(ratingSelect.value).toBe("");

    await waitFor(() => {
      expect(mocks.getCafes).toHaveBeenCalled();
    });

    expect(lastCafeRequest()[6]).toBe("");
  });

  it("sends 4 when selecting 4+ stars", async () => {
    renderBrowsePage();

    fireEvent.change(
      screen.getByLabelText("map.minimumRating"),
      { target: { value: "4" } }
    );

    await waitFor(() => {
      expect(lastCafeRequest()[6]).toBe("4");
    });
  });

  it("updates the API request when rating changes", async () => {
    renderBrowsePage();

    const ratingSelect = screen.getByLabelText(
      "map.minimumRating"
    );

    fireEvent.change(ratingSelect, {
      target: { value: "4" },
    });

    await waitFor(() => {
      expect(lastCafeRequest()[6]).toBe("4");
    });

    fireEvent.change(ratingSelect, {
      target: { value: "4.5" },
    });

    await waitFor(() => {
      expect(lastCafeRequest()[6]).toBe("4.5");
    });
  });

  it("removes the rating filter when reset", async () => {
    renderBrowsePage();

    const ratingSelect = screen.getByLabelText(
      "map.minimumRating"
    );

    fireEvent.change(ratingSelect, {
      target: { value: "4" },
    });

    await waitFor(() => {
      expect(lastCafeRequest()[6]).toBe("4");
    });

    fireEvent.change(ratingSelect, {
      target: { value: "" },
    });

    await waitFor(() => {
      expect(lastCafeRequest()[6]).toBe("");
    });
  });

  it("combines rating and price filtering", async () => {
    renderBrowsePage();

    fireEvent.change(
      screen.getByLabelText("Maximum price"),
      { target: { value: "2" } }
    );

    fireEvent.change(
      screen.getByLabelText("map.minimumRating"),
      { target: { value: "4" } }
    );

    await waitFor(() => {
      const args = lastCafeRequest();

      expect(args[2]).toBe("2");
      expect(args[6]).toBe("4");
    });
  });
});
