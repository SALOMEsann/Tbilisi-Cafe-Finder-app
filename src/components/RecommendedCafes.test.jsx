import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import { MemoryRouter } from "react-router";
import RecommendedCafes from "./RecommendedCafes";

vi.mock("react-i18next", () => {
  const translations = {
    "recommendations.title": "Recommended Cafés",
    "recommendations.loading": "Loading recommendations...",
    "recommendations.error": "Could not load recommendations.",
    "recommendations.noResults":
      "No cafés match your selected preferences.",
    "recommendations.noScore":
      "No personalized score available",
    "recommendations.details": "View details",
  };

  const t = (key, options = {}) => {
    if (key === "recommendations.match") {
      return `${options.percentage}% match`;
    }

    return translations[key] ?? key;
  };

  return {
    useTranslation: () => ({
      t,
      i18n: { resolvedLanguage: "en" },
    }),
  };
});

const sampleRecommendations = [
  {
    id: 1,
    name: "Garden Brew",
    match_percentage: 94.44,
    explanations: ["Offers Wi-Fi"],
  },
  {
    id: 2,
    name: "Study Bean",
    match_percentage: 77.78,
    explanations: ["Offers Wi-Fi"],
  },
  {
    id: 3,
    name: "City Espresso",
    match_percentage: 50,
    explanations: ["Offers Wi-Fi"],
  },
];

function renderRecommendations(recommendations) {
  return render(
    <MemoryRouter>
      {recommendations === undefined ? (
        <RecommendedCafes />
      ) : (
        <RecommendedCafes
          recommendations={recommendations}
        />
      )}
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: sampleRecommendations,
      }),
    })
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("Recommended Cafes Component", () => {
  it("displays recommended cafes", async () => {
    renderRecommendations();

    expect(
      await screen.findByText("Garden Brew")
    ).toBeTruthy();

    expect(screen.getByText("Study Bean")).toBeTruthy();
    expect(screen.getByText("City Espresso")).toBeTruthy();
  });

  it("displays match percentages", async () => {
    renderRecommendations();

    expect(
      await screen.findByText("94.44% match")
    ).toBeTruthy();

    expect(
      screen.getByText("77.78% match")
    ).toBeTruthy();

    expect(
      screen.getByText("50% match")
    ).toBeTruthy();
  });

  it("displays recommendation explanations", async () => {
    renderRecommendations();

    await screen.findByText("Garden Brew");

    expect(
      screen.getAllByText("Offers Wi-Fi")
    ).toHaveLength(3);
  });

  it("sorts cafes by highest match percentage", () => {
    const recommendations = [
      {
        id: 1,
        name: "Low Match",
        match_percentage: 30,
      },
      {
        id: 2,
        name: "High Match",
        match_percentage: 90,
      },
      {
        id: 3,
        name: "Medium Match",
        match_percentage: 60,
      },
    ];

    const { container } =
      renderRecommendations(recommendations);

    const articles =
      container.querySelectorAll("article");

    expect(
      within(articles[0]).getByText("High Match")
    ).toBeTruthy();

    expect(
      within(articles[1]).getByText("Medium Match")
    ).toBeTruthy();

    expect(
      within(articles[2]).getByText("Low Match")
    ).toBeTruthy();
  });

  it("handles cafes without a match percentage", () => {
    renderRecommendations([
      {
        id: 1,
        name: "Unscored Cafe",
        match_percentage: null,
        explanations: [],
      },
    ]);

    expect(
      screen.getByText(
        "No personalized score available"
      )
    ).toBeTruthy();
  });

  it("shows a message when no cafes match", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ results: [] }),
      })
    );

    renderRecommendations();

    await waitFor(() => {
      expect(
        screen.getByText(
          "No cafés match your selected preferences."
        )
      ).toBeTruthy();
    });
  });
});