import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import CafeMap from "../components/map/CafeMap";
import AmenityFilter from "../components/AmenityFilter";
import PriceFilter from "../components/PriceFilter";
import NeighborhoodFilter from "../components/NeighborhoodFilter";

import { getNeighborhoods } from "../services/cafeService";

import "./Map.css";

function MapPage() {
  const location = useLocation();
  const selectedCafe = location.state?.selectedCafe;
  const { t } = useTranslation();

  const [selectedAmenities, setSelectedAmenities] =
    useState([]);

  const [selectedNeighborhood, setSelectedNeighborhood] =
    useState("");

  const [selectedMaxPrice, setSelectedMaxPrice] =
    useState("");

  const [neighborhoods, setNeighborhoods] =
    useState([]);

  const [neighborhoodError, setNeighborhoodError] =
    useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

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

  function handleSearch(event) {
    event.preventDefault();
    setSearchTerm(searchInput);
  }

  return (
    <main className="page-content map-page">
      <h1>{t("map.title")}</h1>

      <p>{t("map.description")}</p>

      <form
        className="map-search-row"
        onSubmit={handleSearch}
      >
        <input
          className="map-search"
          type="search"
          placeholder={t("map.searchPlaceholder")}
          value={searchInput}
          onChange={(event) =>
            setSearchInput(event.target.value)
          }
        />

        <button
          className="map-search-button"
          type="submit"
          aria-label={t("map.searchAriaLabel")}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              cx="10"
              cy="10"
              r="6"
            />
            <line
              x1="15"
              y1="15"
              x2="21"
              y2="21"
            />
          </svg>
        </button>
      </form>

      <div className="basic-filters-row">
  <NeighborhoodFilter
    neighborhoods={neighborhoods}
    selectedNeighborhood={selectedNeighborhood}
    onChange={setSelectedNeighborhood}
  />

  <PriceFilter
    selectedMaxPrice={selectedMaxPrice}
    onChange={setSelectedMaxPrice}
  />
</div>

<AmenityFilter
  selectedAmenities={selectedAmenities}
  onChange={setSelectedAmenities}
/>

      <CafeMap
  selectedAmenities={selectedAmenities}
  selectedNeighborhood={selectedNeighborhood}
  selectedMaxPrice={selectedMaxPrice}
  searchTerm={searchTerm}
  selectedCafe={selectedCafe}
/>
    </main>
  );
}

export default MapPage;