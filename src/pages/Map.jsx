import { useEffect, useState } from "react";

import CafeMap from "../components/map/CafeMap";
import AmenityFilter from "../components/AmenityFilter";
import NeighborhoodFilter from "../components/NeighborhoodFilter";

import { getNeighborhoods } from "../services/cafeService";

import "./Map.css";

function MapPage() {
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("");
  const [neighborhoods, setNeighborhoods] = useState([]);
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

  return (
    <main className="page-content map-page">
      <h1>Explore Cafés in Tbilisi</h1>

      <p>
        Discover cafés around Tbilisi using our interactive map.
      </p>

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

      <CafeMap
        selectedAmenities={selectedAmenities}
        selectedNeighborhood={selectedNeighborhood}
      />
    </main>
  );
}

export default MapPage;