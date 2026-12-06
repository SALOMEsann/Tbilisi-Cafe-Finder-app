import { useState } from "react";
import { useTranslation } from "react-i18next";

const initialPreferences = {
  max_price_level: "",
  max_distance_km: "",
  preferred_food_category_id: "",
  amenities: {
    wifi: "no_preference",
    quiet: "no_preference",
    laptop_friendly: "no_preference",
    outdoor_seating: "no_preference",
    pet_friendly: "no_preference",
  },
};

const amenities = [
  "wifi",
  "quiet",
  "laptop_friendly",
  "outdoor_seating",
  "pet_friendly",
];

const foodCategories = [
  { id: 1, key: "georgian" },
  { id: 2, key: "asian" },
  { id: 3, key: "mexican" },
  { id: 4, key: "italian" },
];

function Preference() {
  const { t } = useTranslation();

  const [preferences, setPreferences] = useState(initialPreferences);
  const [message, setMessage] = useState(false);

  function updatePreference(field, value) {
    setPreferences((previous) => ({
      ...previous,
      [field]: value,
    }));
    setMessage(false);
  }

  function updateAmenity(amenity, value) {
    setPreferences((previous) => ({
      ...previous,
      amenities: {
        ...previous.amenities,
        [amenity]: value,
      },
    }));
    setMessage(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    // Temporary: Django API is not connected yet.
    console.log("Selected preferences:", preferences);

    setMessage(true);
  }

  return (
    <main className="page-content">
      <h2>{t("preferences.title")}</h2>

      <p>{t("preferences.description")}</p>

      <form onSubmit={handleSubmit}>
        <h3>{t("preferences.priceRange")}</h3>

        <label htmlFor="price">
          {t("preferences.maxPrice")}
        </label>

        <select
          id="price"
          value={preferences.max_price_level}
          onChange={(event) =>
            updatePreference("max_price_level", event.target.value)
          }
        >
          <option value="">
            {t("preferences.noPreference")}
          </option>
          <option value="1">
            {t("preferences.affordable")}
          </option>
          <option value="2">
            {t("preferences.moderate")}
          </option>
          <option value="3">
            {t("preferences.expensive")}
          </option>
        </select>

        <h3>{t("preferences.distance")}</h3>

        <label htmlFor="distance">
          {t("preferences.maxDistance")}
        </label>

        <select
          id="distance"
          value={preferences.max_distance_km}
          onChange={(event) =>
            updatePreference("max_distance_km", event.target.value)
          }
        >
          <option value="">
            {t("preferences.noPreference")}
          </option>
          <option value="1">1 km</option>
          <option value="3">3 km</option>
          <option value="5">5 km</option>
        </select>

        <h3>{t("preferences.amenities")}</h3>

        <p>{t("preferences.amenitiesDescription")}</p>

        {amenities.map((amenity) => (
          <div key={amenity} style={{ marginBottom: "16px" }}>
            <label htmlFor={amenity}>
              {t(`amenityFilter.options.${amenity}`)}:{" "}
            </label>

            <select
              id={amenity}
              value={preferences.amenities[amenity]}
              onChange={(event) =>
                updateAmenity(amenity, event.target.value)
              }
            >
              <option value="no_preference">
                {t("preferences.noPreference")}
              </option>
              <option value="preferred">
                {t("preferences.preferred")}
              </option>
              <option value="required">
                {t("preferences.required")}
              </option>
            </select>
          </div>
        ))}

        <h3>{t("preferences.foodCategory")}</h3>

        <label htmlFor="food">
          {t("preferences.preferredFoodCategory")}
        </label>

        <select
          id="food"
          value={preferences.preferred_food_category_id}
          onChange={(event) =>
            updatePreference(
              "preferred_food_category_id",
              event.target.value
            )
          }
        >
          <option value="">
            {t("preferences.noPreference")}
          </option>

          {foodCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {t(`preferences.foodCategories.${category.key}`)}
            </option>
          ))}
        </select>

        <div style={{ marginTop: "24px" }}>
          <button type="submit">
            {t("preferences.save")}
          </button>
        </div>

        {message && (
          <p role="status">{t("preferences.success")}</p>
        )}
      </form>
    </main>
  );
}

export default Preference;