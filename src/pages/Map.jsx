import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import CafeMap from "../components/map/CafeMap";
import AmenityFilter from "../components/AmenityFilter";
import PriceFilter from "../components/PriceFilter";
import NeighborhoodFilter from "../components/NeighborhoodFilter";
import useDebounce from "../hooks/useDebounce";

import { getNeighborhoods } from "../services/cafeService";

import "./Map.css";

function MapPage() {
  const location = useLocation();
  const selectedCafe = location.state?.selectedCafe;

  const { t } = useTranslation();
  const searchInputRef = useRef(null);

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

  const [searchQuery, setSearchQuery] =
    useState("");

  const debouncedSearchQuery = useDebounce(
    searchQuery,
    300
  );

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

      <div className="map-search-row">
        <input
          ref={searchInputRef}
          className="map-search"
          type="search"
          aria-label={t("map.searchAriaLabel")}
          placeholder={t("map.searchPlaceholder")}
          value={searchQuery}
          onChange={(event) =>
            setSearchQuery(event.target.value)
          }
        />

        <button
          className="map-search-button"
          type="button"
          aria-label={t("map.searchAriaLabel")}
          onClick={() =>
            searchInputRef.current?.focus()
          }
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="6" />
            <line
              x1="15"
              y1="15"
              x2="21"
              y2="21"
            />
          </svg>
        </button>
      </div>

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

      {neighborhoodError && (
        <p role="alert">
          {t("map.neighborhoodError", {
            defaultValue:
              "Could not load neighborhoods.",
          })}
        </p>
      )}

      <CafeMap
        selectedAmenities={selectedAmenities}
        selectedNeighborhood={selectedNeighborhood}
        selectedMaxPrice={selectedMaxPrice}
        selectedCafe={selectedCafe}
        searchQuery={debouncedSearchQuery}
        searchTerm={debouncedSearchQuery}
      />
    </main>
  );
}

export default MapPage;