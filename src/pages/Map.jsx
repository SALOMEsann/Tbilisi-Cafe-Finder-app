import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import CafeMap from "../components/map/CafeMap";
import AmenityFilter from "../components/AmenityFilter";
import PriceFilter from "../components/PriceFilter";
import NeighborhoodFilter from "../components/NeighborhoodFilter";
import useDebounce from "../hooks/useDebounce";
import useGeolocation from "../hooks/useGeolocation";
import { getNeighborhoods } from "../services/cafeService";

import "./Map.css";

function MapPage() {

  const location = useLocation();
  const selectedCafe = location.state?.selectedCafe;

  const { t, i18n } = useTranslation();

  const {
    coordinates,
    loading: locationLoading,
    getLocation,
  } = useGeolocation();

  const [showUserLocation, setShowUserLocation] = useState(false);
  const [locationError, setLocationError] = useState("");


  const searchInputRef = useRef(null);

  const language = i18n.resolvedLanguage === "ka" ? "ka" : "en";

  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("");
  const [selectedMaxPrice, setSelectedMaxPrice] = useState("");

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

  // Track which language the selected neighborhood belongs to.
  const [neighborhoodLanguage, setNeighborhoodLanguage] =
    useState(language);

  const activeNeighborhood =
    neighborhoodLanguage === language
      ? selectedNeighborhood
      : "";

  useEffect(() => {
    let active = true;

    async function loadNeighborhoods() {
      try {
        const results = await getNeighborhoods(language);

        if (active) {
          setNeighborhoods(results);
          setNeighborhoodError(false);
          setSelectedNeighborhood("");
          setNeighborhoodLanguage(language);
        }
      } catch {
        if (active) {
          setNeighborhoods([]);
          setNeighborhoodError(true);
          setSelectedNeighborhood("");
          setNeighborhoodLanguage(language);
        }
      }
    }

    loadNeighborhoods();

    return () => {
      active = false;
    };
  }, [language]);


async function handleLocationClick() {
  if (showUserLocation) {
    setShowUserLocation(false);
    setLocationError("");
    return;
  }

  setLocationError("");

  try {
    await getLocation();
    setShowUserLocation(true);
  } catch (error) {
    const errorKeys = {
      0: "locationUnsupported",
      1: "locationDenied",
      2: "locationUnavailable",
      3: "locationTimeout",
    };

    const key = errorKeys[error.code];

    setLocationError(
      key
        ? t(`preferences.${key}`)
        : t("preferences.locationUnavailable")
    );
  }
}


  return (
    <main className="page-content map-page">
      <h1>{t("map.title")}</h1>

      <p>{t("map.description")}</p>

      <div className="map-location-controls">
        <button
          type="button"
          className="map-location-button"
          onClick={handleLocationClick}
          disabled={locationLoading}
        >
          {locationLoading
            ? t("map.locationLoading")
            : showUserLocation
              ? t("map.hideMyLocation")
              : t("map.showMyLocation")}
        </button>

        {locationError && (
          <p role="alert" className="map-location-error">
            {locationError}
          </p>
        )}
      </div>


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
          neighborhoods={
            neighborhoodLanguage === language
              ? neighborhoods
              : []
          }
          selectedNeighborhood={activeNeighborhood}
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
        selectedNeighborhood={activeNeighborhood}
        selectedMaxPrice={selectedMaxPrice}
        selectedCafe={selectedCafe}
        searchQuery={debouncedSearchQuery}
        language={language}
        userCoordinates={showUserLocation ? coordinates : null}
        showUserLocation={showUserLocation}
      />
    </main>
  );
}

export default MapPage;