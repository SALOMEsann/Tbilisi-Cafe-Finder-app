import { useState } from "react";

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
  { id: 1, name: "Georgian" },
  { id: 2, name: "Asian" },
  { id: 3, name: "Mexican" },
  { id: 4, name: "Italian" },
];

function Preference() {
  const [preferences, setPreferences] = useState(initialPreferences);
  const [message, setMessage] = useState("");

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

  function handleSubmit(event) {
    event.preventDefault();

    console.log("Selected preferences:", preferences);

    setMessage(
      "Preferences selected. Saving will be connected when the API is ready."
    );
  }

  return (
    <main className="preferences-page">
      <h1 className="preferences-title">my preferences</h1>

      <form className="preferences-form" onSubmit={handleSubmit}>
        <div className="preferences-grid">
          {/* Left column */}
          <div className="preferences-column">
            <div className="preference-item">
              <img src="/icons/location-icon.png" alt="" />

              <div>
                <label htmlFor="distance">
                  My preferred location
                </label>

                <select
                  id="distance"
                  value={preferences.max_distance_km}
                  onChange={(event) =>
                    updatePreference(
                      "max_distance_km",
                      event.target.value
                    )
                  }
                >
                  <option value="">No preference</option>
                  <option value="1">Within 1 km</option>
                  <option value="3">Within 3 km</option>
                  <option value="5">Within 5 km</option>
                </select>
              </div>
            </div>

            <div className="preference-item">
              <img src="/icons/money-icon.png" alt="" />

              <div>
                <label htmlFor="price">
                  My preferred price range
                </label>

                <select
                  id="price"
                  value={preferences.max_price_level}
                  onChange={(event) =>
                    updatePreference(
                      "max_price_level",
                      event.target.value
                    )
                  }
                >
                  <option value="">No preference</option>
                  <option value="1">$ - Affordable</option>
                  <option value="2">$$ - Moderate</option>
                  <option value="3">$$$ - Expensive</option>
                </select>
              </div>
            </div>

            <div className="preference-item">
              <img src="/icons/wifi-icon.png" alt="" />

              <div>
                <label htmlFor="wifi">
                  Wi-Fi accessibility
                </label>

                <select
                  id="wifi"
                  value={preferences.amenities.wifi}
                  onChange={(event) =>
                    updateAmenity("wifi", event.target.value)
                  }
                >
                  <option value="no_preference">
                    No preference
                  </option>
                  <option value="preferred">Preferred</option>
                  <option value="required">Required</option>
                </select>
              </div>
            </div>

            <div className="preference-item">
              <img src="/icons/food-icon.png" alt="" />

              <div>
                <label htmlFor="food">
                  Preferred food category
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
                  <option value="">No preference</option>

                  {foodCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="preferences-column">
            {amenities.map((amenity) => (
              <div className="preference-item" key={amenity.key}>
                <img
                  src={`/icons/${amenity.icon}`}
                  alt=""
                />

                <div>
                  <label htmlFor={amenity.key}>
                    {amenity.label}
                  </label>

                  <select
                    id={amenity.key}
                    value={preferences.amenities[amenity.key]}
                    onChange={(event) =>
                      updateAmenity(
                        amenity.key,
                        event.target.value
                      )
                    }
                  >
                    <option value="no_preference">
                      No preference
                    </option>
                    <option value="preferred">Preferred</option>
                    <option value="required">Required</option>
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
          Save preferences
        </button>

        {message && (
          <p className="preferences-message" role="status">
            {message}
          </p>
        )}
      </form>
    </main>
  );
}

export default Preference;