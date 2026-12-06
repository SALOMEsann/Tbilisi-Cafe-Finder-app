
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import NeighborhoodFilter from "../components/NeighborhoodFilter";
import { getNeighborhoods } from "../services/cafeService";

const initialPreferences = {
  neighborhood: "",
  max_price_level: "",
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
  { key: "wifi", label: "Wi-Fi" },
  { key: "quiet", label: "Quiet Atmosphere" },
  { key: "laptop_friendly", label: "Laptop Friendly" },
  { key: "outdoor_seating", label: "Outdoor Seating" },
  { key: "pet_friendly", label: "Pet Friendly" },
];

const foodCategories = [
  { id: 1, name: "Georgian" },
  { id: 2, name: "Asian" },
  { id: 3, name: "Mexican" },
  { id: 4, name: "Italian" },
];

function Preference() {
  const navigate = useNavigate();
  const [preferences, setPreferences] = useState(initialPreferences);
  const [message, setMessage] = useState("");

const [neighborhoods, setNeighborhoods] = useState([]);
const [neighborhoodError, setNeighborhoodError] = useState("");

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
        setNeighborhoodError("Could not load neighborhoods.");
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

  // These features are not connected yet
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

    // Pass personalized results to the recommendations page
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


  return (
    <main className="page-content">
      <h2>Your Café Preferences</h2>

      <p>
        Choose what matters most to you when looking for a café in Tbilisi.
      </p>

      <form onSubmit={handleSubmit}>

<h3>Neighborhood</h3>

<NeighborhoodFilter
  neighborhoods={neighborhoods}
  selectedNeighborhood={preferences.neighborhood}
  onChange={(value) =>
    updatePreference("neighborhood", value)
  }
/>

{neighborhoodError && (
  <p role="alert">{neighborhoodError}</p>
)}

        <h3>Price Range</h3>
        <label htmlFor="price">Maximum preferred price: </label>
        <select
          id="price"
          value={preferences.max_price_level}
          onChange={(event) =>
            updatePreference("max_price_level", event.target.value)
          }
        >
          <option value="">No Preference</option>
          <option value="1">$ - Affordable</option>
          <option value="2">$$ - Moderate</option>
          <option value="3">$$$ - Expensive</option>
        </select>

        <h3>Distance</h3>
        <label htmlFor="distance">Maximum distance: </label>
        <select
          id="distance"
          value={preferences.max_distance_km}
          onChange={(event) =>
            updatePreference("max_distance_km", event.target.value)
          }
        >
          <option value="">No Preference</option>
          <option value="1">1 km</option>
          <option value="3">3 km</option>
          <option value="5">5 km</option>
        </select>

        <h3>Amenities</h3>
        <p>
          Required means the café must have the feature.
          Preferred means you would like it, but it is not mandatory.
        </p>

        {amenities.map((amenity) => (
          <div key={amenity.key} style={{ marginBottom: "16px" }}>
            <label htmlFor={amenity.key}>
              {amenity.label}:{" "}
            </label>

            <select
              id={amenity.key}
              value={preferences.amenities[amenity.key]}
              onChange={(event) =>
                updateAmenity(amenity.key, event.target.value)
              }
            >
              <option value="no_preference">No Preference</option>
              <option value="preferred">Preferred</option>
              <option value="required">Required</option>
            </select>
          </div>
        ))}

        <h3>Food Category</h3>
        <label htmlFor="food">Preferred food category: </label>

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
          <option value="">No Preference</option>

          {foodCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <div style={{ marginTop: "24px" }}>
          <button type="submit">Save Preferences</button>
        </div>

        {message && <p role="status">{message}</p>}
      </form>
    </main>
  );
}

export default Preference;
