import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

import NeighborhoodFilter from "../components/NeighborhoodFilter";
import { getNeighborhoods } from "../services/cafeService";

const initialPreferences = {
  neighborhood: "",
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
  {
    key: "outdoor_seating",
    label: "Outdoor seating",
    icon: "food-icon.png",
  },
  {
    key: "pet_friendly",
    label: "Pet-friendly",
    icon: "pet-icon.png",
  },
  {
    key: "quiet",
    label: "Noise level",
    icon: "noise-icon.png",
  },
  {
    key: "laptop_friendly",
    label: "Laptop & outlet accessibility",
    icon: "laptop-icon.png",
  },
];

const foodCategories = [
  { id: 1, key: "georgian" },
  { id: 2, key: "asian" },
  { id: 3, key: "mexican" },
  { id: 4, key: "italian" },
];

function Preference() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [preferences, setPreferences] = useState(
    initialPreferences
  );
  const [message, setMessage] = useState("");
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [neighborhoodError, setNeighborhoodError] =
    useState("");

  useEffect(() => {
    let active = true;

    async function loadNeighborhoods() {
      try {
        const results = await getNeighborhoods();

        if (active) {
          setNeighborhoods(results);
        }
      } catch {
        if (active) {
          setNeighborhoodError(
            "Could not load neighborhoods."
          );
        }
      }
    }

    loadNeighborhoods();

    return () => {
      active = false;
    };
  }, []);

  function updatePreference(field, value) {
    setPreferences((previous) => ({
      ...previous,
      [field]: value,
    }));

    setMessage("");
  }

  function updateAmenity(amenity, value) {
    setPreferences((previous) => ({
      ...previous,
      amenities: {
        ...previous.amenities,
        [amenity]: value,
      },
    }));

    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (
      preferences.max_distance_km !== "" ||
      preferences.preferred_food_category_id !== ""
    ) {
      setMessage(
        "Distance and food category recommendations are not available yet. Please select No Preference for both."
      );
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/recommendations/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(preferences),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to get recommendations."
        );
      }

      navigate("/recommendations-preview", {
        state: {
          recommendations: data.results,
        },
      });
    } catch (error) {
      setMessage(
        error.message || "Could not load recommendations."
      );
    }
  }

  function preferenceOptions() {
    return (
      <>
        <option value="no_preference">
          {t(
            "preferences.noPreference",
            "No preference"
          )}
        </option>

        <option value="preferred">
          {t(
            "preferences.preferred",
            "Preferred"
          )}
        </option>

        <option value="required">
          {t(
            "preferences.required",
            "Required"
          )}
        </option>
      </>
    );
  }

  return (
    <main className="preferences-page">
      <h1 className="preferences-title">
        {t(
          "preferences.title",
          "My preferences"
        )}
      </h1>

      <form
        className="preferences-form"
        onSubmit={handleSubmit}
      >
        <div className="preferences-grid">
          <div className="preferences-column">
            <div className="preference-item">
              <img
                src="/icons/location-icon.png"
                alt=""
              />

              <div>
                <label htmlFor="neighborhood">
                  {t(
                    "preferences.location",
                    "My preferred location"
                  )}
                </label>

                <NeighborhoodFilter
                  neighborhoods={neighborhoods}
                  selectedNeighborhood={
                    preferences.neighborhood
                  }
                  onChange={(value) =>
                    updatePreference(
                      "neighborhood",
                      value
                    )
                  }
                />

                {neighborhoodError && (
                  <p role="alert">
                    {neighborhoodError}
                  </p>
                )}

                <label htmlFor="distance">
                  Maximum distance
                </label>

                <select
                  id="distance"
                  value={
                    preferences.max_distance_km
                  }
                  onChange={(event) =>
                    updatePreference(
                      "max_distance_km",
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    {t(
                      "preferences.noPreference",
                      "No preference"
                    )}
                  </option>
                  <option value="1">
                    Within 1 km
                  </option>
                  <option value="3">
                    Within 3 km
                  </option>
                  <option value="5">
                    Within 5 km
                  </option>
                </select>
              </div>
            </div>

            <div className="preference-item">
              <img
                src="/icons/money-icon.png"
                alt=""
              />

              <div>
                <label htmlFor="price">
                  {t(
                    "preferences.priceRange",
                    "My preferred price range"
                  )}
                </label>

                <select
                  id="price"
                  value={
                    preferences.max_price_level
                  }
                  onChange={(event) =>
                    updatePreference(
                      "max_price_level",
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    {t(
                      "preferences.noPreference",
                      "No preference"
                    )}
                  </option>
                  <option value="1">
                    {t(
                      "preferences.affordable",
                      "$ - Affordable"
                    )}
                  </option>
                  <option value="2">
                    {t(
                      "preferences.moderate",
                      "$$ - Moderate"
                    )}
                  </option>
                  <option value="3">
                    {t(
                      "preferences.expensive",
                      "$$$ - Expensive"
                    )}
                  </option>
                </select>
              </div>
            </div>

            <div className="preference-item">
              <img
                src="/icons/wifi-icon.png"
                alt=""
              />

              <div>
                <label htmlFor="wifi">
                  {t(
                    "preferences.wifi",
                    "Wi-Fi accessibility"
                  )}
                </label>

                <select
                  id="wifi"
                  value={preferences.amenities.wifi}
                  onChange={(event) =>
                    updateAmenity(
                      "wifi",
                      event.target.value
                    )
                  }
                >
                  {preferenceOptions()}
                </select>
              </div>
            </div>

            <div className="preference-item">
              <img
                src="/icons/food-icon.png"
                alt=""
              />

              <div>
                <label htmlFor="food">
                  {t(
                    "preferences.preferredFoodCategory",
                    "Preferred food category"
                  )}
                </label>

                <select
                  id="food"
                  value={
                    preferences.preferred_food_category_id
                  }
                  onChange={(event) =>
                    updatePreference(
                      "preferred_food_category_id",
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    {t(
                      "preferences.noPreference",
                      "No preference"
                    )}
                  </option>

                  {foodCategories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {t(
                        `preferences.foodCategories.${category.key}`,
                        category.key
                      )}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="preferences-column">
            {amenities.map((amenity) => (
              <div
                className="preference-item"
                key={amenity.key}
              >
                <img
                  src={`/icons/${amenity.icon}`}
                  alt=""
                />

                <div>
                  <label htmlFor={amenity.key}>
                    {t(
                      `amenityFilter.options.${amenity.key}`,
                      amenity.label
                    )}
                  </label>

                  <select
                    id={amenity.key}
                    value={
                      preferences.amenities[
                        amenity.key
                      ]
                    }
                    onChange={(event) =>
                      updateAmenity(
                        amenity.key,
                        event.target.value
                      )
                    }
                  >
                    {preferenceOptions()}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="save-preferences-button"
        >
          {t(
            "preferences.save",
            "Get recommendations"
          )}
        </button>

        {message && (
          <p
            className="preferences-message"
            role="status"
          >
            {message}
          </p>
        )}
      </form>
    </main>
  );
}

export default Preference;