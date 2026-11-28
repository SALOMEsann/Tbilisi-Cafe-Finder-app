import { useEffect, useState } from "react";

import AmenityFilter from "../components/AmenityFilter";
import NeighborhoodFilter from "../components/NeighborhoodFilter";
import { getCafes, getNeighborhoods } from "../services/cafeService";

function Cafe() {
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("");
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [neighborhoodError, setNeighborhoodError] = useState(null);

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

  useEffect(() => {
    let active = true;

    async function loadCafes() {
      setLoading(true);
      setError(null);

      try {
        const results = await getCafes(
        selectedAmenities,
        selectedNeighborhood
      );

        if (active) {
          setCafes(results);
        }
      } catch {
        if (active) {
          setError("Could not load cafés. Please try again.");
          setCafes([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCafes();

    return () => {
      active = false;
    };
  }, [selectedAmenities, selectedNeighborhood]);

  return (
    <main className="page-content">
      <h1>Browse Cafés in Tbilisi</h1>

      <p>Discover cafés based on your preferences.</p>

      <NeighborhoodFilter
        neighborhoods={neighborhoods}
        selectedNeighborhood={selectedNeighborhood}
        onChange={setSelectedNeighborhood}
      />

      {neighborhoodError && (
        <p role="alert">{neighborhoodError}</p>
      )}

      <AmenityFilter
        selectedAmenities={selectedAmenities}
        onChange={setSelectedAmenities}
      />

      {loading && (
        <p role="status">Loading cafés...</p>
      )}

      {error && (
        <p role="alert">{error}</p>
      )}

      {!loading && !error && (
        <section aria-label="Café results">
          <h2>Results ({cafes.length})</h2>

          {cafes.length === 0 ? (
            <p>No cafés match your selected filters.</p>
          ) : (
            <div className="cafe-list">
              {cafes.map((cafe) => (
                <article
                  key={cafe.id}
                  className="cafe-card"
                >
                  <h3>{cafe.name}</h3>

                  <p>{cafe.neighborhood}</p>

                  <p>{cafe.description}</p>

                  <p>Price level: {cafe.price_level}</p>

                  <h4>Amenities</h4>

                  <ul>
                    {cafe.amenities.map((amenity) => (
                      <li key={amenity}>{amenity}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default Cafe;