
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
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import CreateCafe from "./CreateCafe";

const mocks = vi.hoisted(() => ({
  createCafe: vi.fn(),
  getAmenities: vi.fn(),
  getFoodCategories: vi.fn(),
  uploadCafeImages: vi.fn(),
}));

vi.mock("../services/cafeService", () => ({
  createCafe: mocks.createCafe,
  getAmenities: mocks.getAmenities,
  getFoodCategories: mocks.getFoodCategories,
  uploadCafeImages: mocks.uploadCafeImages,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key, fallback) =>
      typeof fallback === "string" ? fallback : key,
    i18n: {
      resolvedLanguage: "en",
    },
  }),
}));

const amenities = [
  { amenity_id: 1, name: "Wi-Fi" },
  { amenity_id: 3, name: "Laptop Friendly" },
];

const categories = [
  { category_id: 1, name: "Georgian" },
  { category_id: 2, name: "Asian" },
];

function renderPage() {
  return render(
    <MemoryRouter>
      <CreateCafe />
    </MemoryRouter>
  );
}

async function fillRequiredFields(user) {
  await user.type(
    screen.getByLabelText("Café name in English"),
    "Test Cafe"
  );

  await user.type(
    screen.getByLabelText("Café name in Georgian"),
    "სატესტო კაფე"
  );

  await user.type(
    screen.getByLabelText("Description in English"),
    "A test cafe."
  );

  await user.type(
    screen.getByLabelText("Description in Georgian"),
    "სატესტო კაფე."
  );

  await user.type(
    screen.getByLabelText("Neighborhood in English"),
    "Saburtalo"
  );

  await user.type(
    screen.getByLabelText("Neighborhood in Georgian"),
    "საბურთალო"
  );

  await user.type(
    screen.getByLabelText("Address in English"),
    "Test Address 1"
  );

  await user.type(
    screen.getByLabelText("Address in Georgian"),
    "სატესტო მისამართი 1"
  );

  await user.type(
    screen.getByLabelText("Latitude"),
    "41.727"
  );

  await user.type(
    screen.getByLabelText("Longitude"),
    "44.751"
  );
}

describe("Create Cafe Form", () => {
  beforeEach(() => {
    mocks.getAmenities.mockResolvedValue(amenities);
    mocks.getFoodCategories.mockResolvedValue(categories);
    mocks.createCafe.mockResolvedValue({ cafe_id: 24 });
    mocks.uploadCafeImages.mockResolvedValue({
      uploaded_count: 1,
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("loads amenities and food categories", async () => {
    renderPage();

    expect(await screen.findByText("Wi-Fi")).toBeTruthy();
    expect(screen.getByText("Laptop Friendly")).toBeTruthy();
    expect(screen.getByText("Georgian")).toBeTruthy();
    expect(screen.getByText("Asian")).toBeTruthy();

    expect(mocks.getAmenities).toHaveBeenCalledWith("en");
    expect(mocks.getFoodCategories).toHaveBeenCalledWith("en");
  });

  it("allows selecting multiple amenities and categories", async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Wi-Fi");

    await user.click(screen.getByLabelText("Wi-Fi"));
    await user.click(screen.getByLabelText("Laptop Friendly"));
    await user.click(screen.getByLabelText("Georgian"));

    expect(screen.getByLabelText("Wi-Fi").checked).toBe(true);
    expect(
      screen.getByLabelText("Laptop Friendly").checked
    ).toBe(true);
    expect(
      screen.getByLabelText("Georgian").checked
    ).toBe(true);
  });

  it("submits selected amenities and food categories", async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Wi-Fi");
    await fillRequiredFields(user);

    await user.click(screen.getByLabelText("Wi-Fi"));
    await user.click(screen.getByLabelText("Georgian"));

    await user.click(
      screen.getByRole("button", { name: "Create café" })
    );

    await waitFor(() => {
      expect(mocks.createCafe).toHaveBeenCalledWith(
        expect.objectContaining({
          name_en: "Test Cafe",
          latitude: 41.727,
          longitude: 44.751,
          amenity_ids: [1],
          category_ids: [1],
          image_url: [],
        })
      );
    });
  });

  it("uploads selected images after creating a cafe", async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Wi-Fi");
    await fillRequiredFields(user);

    const file = new File(
      ["test image"],
      "cafe.jpg",
      { type: "image/jpeg" }
    );

    await user.upload(
      screen.getByLabelText("Upload café photos"),
      file
    );

    await user.click(
      screen.getByRole("button", { name: "Create café" })
    );

    await waitFor(() => {
      expect(mocks.uploadCafeImages).toHaveBeenCalledWith(
        24,
        expect.arrayContaining([file])
      );
    });

    expect(mocks.createCafe).toHaveBeenCalledTimes(1);
  });

  it("retries image upload without creating another cafe", async () => {
    const user = userEvent.setup();

    mocks.uploadCafeImages
      .mockRejectedValueOnce(new Error("Upload failed"))
      .mockResolvedValueOnce({ uploaded_count: 1 });

    renderPage();

    await screen.findByText("Wi-Fi");
    await fillRequiredFields(user);

    const file = new File(
      ["test image"],
      "cafe.jpg",
      { type: "image/jpeg" }
    );

    await user.upload(
      screen.getByLabelText("Upload café photos"),
      file
    );

    await user.click(
      screen.getByRole("button", { name: "Create café" })
    );

    expect(
      await screen.findByRole("button", {
        name: "Retry photo upload",
      })
    ).toBeTruthy();

    await user.click(
      screen.getByRole("button", {
        name: "Retry photo upload",
      })
    );

    await waitFor(() => {
      expect(mocks.uploadCafeImages).toHaveBeenCalledTimes(2);
    });

    expect(mocks.createCafe).toHaveBeenCalledTimes(1);
  });
});
