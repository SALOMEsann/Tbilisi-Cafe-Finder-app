import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import CafeMap from "../components/map/CafeMap";
import AmenityFilter from "../components/AmenityFilter";
import PriceFilter from "../components/PriceFilter";
import CafeSearch from "../components/CafeSearch";
import useDebounce from "../hooks/useDebounce";
import NeighborhoodFilter from "../components/NeighborhoodFilter";

import { getNeighborhoods } from "../services/cafeService";

import "./Map.css";

function MapPage() {
  const { t } = useTranslation();

  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("");
  const [selectedMaxPrice, setSelectedMaxPrice] = useState("");
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [neighborhoodError, setNeighborhoodError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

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
          setNeighborhoodError(true);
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
      <h1>{t("map.title")}</h1>

      <p>{t("map.description")}</p>

      <NeighborhoodFilter
        neighborhoods={neighborhoods}
        selectedNeighborhood={selectedNeighborhood}
        onChange={setSelectedNeighborhood}
      />

      {neighborhoodError && (
        <p role="alert">{t("map.neighborhoodError")}</p>
      )}

      <AmenityFilter
        selectedAmenities={selectedAmenities}
        onChange={setSelectedAmenities}
      />

      <PriceFilter
        selectedMaxPrice={selectedMaxPrice}
        onChange={setSelectedMaxPrice}
      />

      <CafeSearch
        value={searchQuery}
        onChange={setSearchQuery}
      />

      <CafeMap
        selectedAmenities={selectedAmenities}
        selectedNeighborhood={selectedNeighborhood}
        selectedMaxPrice={selectedMaxPrice}
        searchQuery={debouncedSearchQuery}
      />
    </main>
  );
}

export default MapPage;
