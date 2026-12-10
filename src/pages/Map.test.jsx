import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import MapPage from "./Map";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) =>
      ({
        "map.title": "Map",
        "map.description": "Explore cafés",
        "map.showMyLocation": "Show My Location",
        "map.hideMyLocation": "Hide My Location",
        "map.locationLoading": "Finding your location...",
        "preferences.locationDenied": "Location denied",
        "preferences.locationUnavailable": "Location unavailable",
        "preferences.locationTimeout": "Location timed out",
        "preferences.locationUnsupported": "Location unsupported",
      })[key] ?? key,
    i18n: { resolvedLanguage: "en" },
  }),
}));

vi.mock("react-router", async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    useLocation: () => ({ state: null }),
  };
});

vi.mock("../services/cafeService", () => ({
  getNeighborhoods: vi.fn().mockResolvedValue([]),
}));

vi.mock("../hooks/useDebounce", () => ({
  default: (value) => value,
}));

vi.mock("../components/AmenityFilter", () => ({
  default: () => null,
}));

vi.mock("../components/PriceFilter", () => ({
  default: () => null,
}));

vi.mock("../components/NeighborhoodFilter", () => ({
  default: () => null,
}));

// Mock Leaflet so we can test the Map page independently.
vi.mock("../components/map/CafeMap", () => ({
  default: ({ userCoordinates, showUserLocation }) => (
    <div data-testid="cafe-map">
      {showUserLocation && userCoordinates && (
        <div data-testid="user-location-marker">
          {userCoordinates.latitude},
          {userCoordinates.longitude}
        </div>
      )}
    </div>
  ),
}));

beforeEach(() => {
  vi.stubGlobal("navigator", {
    geolocation: {
      getCurrentPosition: vi.fn((onSuccess) => {
        onSuccess({
          coords: {
            latitude: 41.7151,
            longitude: 44.8271,
          },
        });
      }),
    },
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Map user location", () => {
  it("does not request location automatically", () => {
    render(<MapPage />);

    expect(
      navigator.geolocation.getCurrentPosition
    ).not.toHaveBeenCalled();

    expect(
      screen.getByText("Show My Location")
    ).toBeTruthy();

    expect(
      screen.queryByTestId("user-location-marker")
    ).toBeNull();
  });

  it("shows user location after clicking the button", async () => {
    render(<MapPage />);

    await act(async () => {
      fireEvent.click(
        screen.getByText("Show My Location")
      );
    });

    await waitFor(() => {
      expect(
        screen.getByTestId("user-location-marker")
      ).toBeTruthy();
    });

    expect(
      screen.getByTestId("user-location-marker")
        .textContent
    ).toContain("41.7151");

    expect(
      screen.getByText("Hide My Location")
    ).toBeTruthy();
  });

  it("hides the user location marker", async () => {
    render(<MapPage />);

    await act(async () => {
      fireEvent.click(
        screen.getByText("Show My Location")
      );
    });

    await waitFor(() => {
      expect(
        screen.getByTestId("user-location-marker")
      ).toBeTruthy();
    });

    fireEvent.click(
      screen.getByText("Hide My Location")
    );

    expect(
      screen.queryByTestId("user-location-marker")
    ).toBeNull();
  });

  it("displays an error when permission is denied", async () => {
    navigator.geolocation.getCurrentPosition =
      vi.fn((onSuccess, onError) => {
        onError({
          code: 1,
          message: "Permission denied",
        });
      });

    render(<MapPage />);

    await act(async () => {
      fireEvent.click(
        screen.getByText("Show My Location")
      );
    });

    await waitFor(() => {
      expect(
        screen.getByRole("alert").textContent
      ).toContain("Location denied");
    });

    expect(
      screen.queryByTestId("user-location-marker")
    ).toBeNull();
  });
});