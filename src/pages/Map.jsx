import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import CafeMap from "../components/map/CafeMap";
import AmenityFilter from "../components/AmenityFilter";
import PriceFilter from "../components/PriceFilter";
import NeighborhoodFilter from "../components/NeighborhoodFilter";
import useDebounce from "../hooks/useDebounce";
import useGeolocation from "../hooks/useGeolocation";

import {
  getNeighborhoods,
  getNearbyCafes,
} from "../services/cafeService";

import "./Map.css";

const NEARBY_RADIUS_KM = 3;

const LOCATION_ERROR_KEYS = {
  0: "locationUnsupported",
  1: "locationDenied",
  2: "locationUnavailable",
  3: "locationTimeout",
};

function getLocationErrorKey(error) {
  const key = LOCATION_ERROR_KEYS[error?.code];

  return key
    ? `preferences.${key}`
    : "preferences.locationUnavailable";
}

function MapPage() {
  const location = useLocation();
  const selectedCafe = location.state?.selectedCafe;

  const { t, i18n } = useTranslation();

  const language =
    i18n.resolvedLanguage === "ka" ? "ka" : "en";

  const {
    coordinates,
    loading: locationLoading,
    getLocation,
  } = useGeolocation();

  // User location state.
  const [showUserLocation, setShowUserLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [maxDistanceKm, setMaxDistanceKm] = useState(null);
  const [distanceSortOrder, setDistanceSortOrder] = useState("none");
  const [distanceError, setDistanceError] = useState("");
  const [distanceLoading, setDistanceLoading] = useState(false);


  // Nearby cafés state.
  const [nearbyCafes, setNearbyCafes] = useState([]);
  const [showNearbyCafes, setShowNearbyCafes] = useState(false);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState("");
  const [selectedNearbyCafe, setSelectedNearbyCafe] = useState(null);

  // Track the language of the nearby results.
  const nearbyLanguageRef = useRef(language);

  // Prevent outdated nearby requests from updating the page.
  const nearbyRequestIdRef = useRef(0);

  const searchInputRef = useRef(null);

  // Existing filters.
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("");
  const [selectedMaxPrice, setSelectedMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("");

  const [neighborhoods, setNeighborhoods] = useState([]);
  const [neighborhoodError, setNeighborhoodError] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const [neighborhoodLanguage, setNeighborhoodLanguage] =
    useState(language);

  const activeNeighborhood =
    neighborhoodLanguage === language
      ? selectedNeighborhood
      : "";

  // Load neighborhoods whenever the language changes.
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

  // Show or hide the user's current location.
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
      setLocationError(getLocationErrorKey(error));
    }
  }

  // Show or hide nearby cafés.
  async function handleNearbyClick() {
    if (showNearbyCafes) {
      nearbyRequestIdRef.current += 1;

      setShowNearbyCafes(false);
      setSelectedNearbyCafe(null);
      setNearbyError("");
      return;
    }

    const requestId = ++nearbyRequestIdRef.current;

    setNearbyLoading(true);
    setNearbyError("");

    try {
      // Reuse existing coordinates when possible.
      const userLocation =
        coordinates ?? (await getLocation());

      if (requestId !== nearbyRequestIdRef.current) {
        return;
      }

      // Show the user's position on the map.
      setShowUserLocation(true);

      // Retrieve cafés within the fixed 3 km radius.
      const results = await getNearbyCafes(
        userLocation,
        language,
        NEARBY_RADIUS_KM
      );

      if (requestId !== nearbyRequestIdRef.current) {
        return;
      }

      // Remember the language used for this response.
      nearbyLanguageRef.current = language;

      setNearbyCafes(results);
      setSelectedNearbyCafe(null);
      setShowNearbyCafes(true);
    } catch (error) {
      if (requestId !== nearbyRequestIdRef.current) {
        return;
      }

      const isLocationError =
        error?.code !== undefined &&
        LOCATION_ERROR_KEYS[error.code] !== undefined;

      setNearbyError(
        isLocationError
          ? getLocationErrorKey(error)
          : "map.nearbyError"
      );
    } finally {
      if (requestId === nearbyRequestIdRef.current) {
        setNearbyLoading(false);
      }
    }
  }


async function handleDistanceChange(value) {
  setDistanceError("");

  // Clearing the distance filter doesn't require location.
  if (value === "any") {
    setMaxDistanceKm(null);
    return;
  }

  const radius = Number(value);

  if (![1, 3, 5].includes(radius)) {
    return;
  }

  // Reuse coordinates if we already have them.
  if (coordinates) {
    setMaxDistanceKm(radius);
    return;
  }

  setDistanceLoading(true);

  try {
    await getLocation();
    setMaxDistanceKm(radius);
  } catch (error) {
    setDistanceError(getLocationErrorKey(error));
  } finally {
    setDistanceLoading(false);
  }
}

async function handleDistanceSortChange(value) {
  setDistanceError("");

  if (value === "none") {
    setDistanceSortOrder("none");
    return;
  }

  if (value !== "nearest" && value !== "farthest") {
    return;
  }

  if (coordinates) {
    setDistanceSortOrder(value);
    return;
  }

  setDistanceLoading(true);

  try {
    await getLocation();
    setDistanceSortOrder(value);
  } catch (error) {
    setDistanceError(getLocationErrorKey(error));
  } finally {
    setDistanceLoading(false);
  }
}


  // Refresh nearby cafés only when the language changes.
  useEffect(() => {
    if (!showNearbyCafes || !coordinates) {
      return;
    }

    // Avoid a duplicate request when the list first opens.
    if (nearbyLanguageRef.current === language) {
      return;
    }

    nearbyLanguageRef.current = language;

    const requestId = ++nearbyRequestIdRef.current;
    let active = true;

    async function refreshNearbyCafes() {
      setNearbyLoading(true);
      setNearbyError("");

      try {
        const results = await getNearbyCafes(
          coordinates,
          language,
          NEARBY_RADIUS_KM
        );

        if (
          !active ||
          requestId !== nearbyRequestIdRef.current
        ) {
          return;
        }

        setNearbyCafes(results);

        // Update the selected café in the new language.
        setSelectedNearbyCafe((previous) => {
          if (!previous) {
            return null;
          }

          return (
            results.find(
              (cafe) =>
                (cafe.id ?? cafe.cafe_id) ===
                (previous.id ?? previous.cafe_id)
            ) ?? null
          );
        });
      } catch {
        if (
          !active ||
          requestId !== nearbyRequestIdRef.current
        ) {
          return;
        }

        setNearbyError("map.nearbyError");
        setNearbyCafes([]);
        setSelectedNearbyCafe(null);
      } finally {
        if (
          active &&
          requestId === nearbyRequestIdRef.current
        ) {
          setNearbyLoading(false);
        }
      }
    }

    refreshNearbyCafes();

    return () => {
      active = false;
    };
  }, [language, showNearbyCafes, coordinates]);

  return (
    <main className="page-content map-page">
      <h1>{t("map.title")}</h1>

      <p>{t("map.description")}</p>

      {/* User location controls */}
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
            {t(locationError)}
          </p>
        )}
      </div>

      {/* Nearby cafés controls */}
      <div className="map-nearby-controls">
        <button
          type="button"
          className="map-location-button"
          onClick={handleNearbyClick}
          disabled={nearbyLoading || locationLoading}
        >
          {nearbyLoading
            ? t("map.nearbyLoading")
            : showNearbyCafes
              ? t("map.hideNearbyCafes")
              : t("map.showNearbyCafes")}
        </button>

        {nearbyError && (
          <p role="alert" className="map-location-error">
            {t(nearbyError)}
          </p>
        )}
      </div>

      {/* Search bar */}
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

      <div className="map-distance-controls">
        <div className="map-distance-field">
          <label htmlFor="map-max-distance">
            {t("map.maxDistance")}
          </label>

          <select
            id="map-max-distance"
            value={maxDistanceKm ?? "any"}
            onChange={(event) =>
              handleDistanceChange(event.target.value)
            }
            disabled={distanceLoading || locationLoading}
          >
            <option value="any">
              {t("map.anyDistance")}
            </option>

            <option value="1">
              {t("map.within1Km")}
            </option>

            <option value="3">
              {t("map.within3Km")}
            </option>

            <option value="5">
              {t("map.within5Km")}
            </option>
          </select>
        </div>

        <div className="map-distance-field">
          <label htmlFor="map-distance-sort">
            {t("map.sortByDistance")}
          </label>

          <select
            id="map-distance-sort"
            value={distanceSortOrder}
            onChange={(event) =>
              handleDistanceSortChange(event.target.value)
            }
            disabled={distanceLoading || locationLoading}
          >
            <option value="none">
              {t("map.defaultSort")}
            </option>

            <option value="nearest">
              {t("map.nearestFirst")}
            </option>

            <option value="farthest">
              {t("map.farthestFirst")}
            </option>
          </select>
        </div>
      </div>

      {distanceLoading && (
        <p role="status">
          {t("map.locationLoading")}
        </p>
      )}

      {distanceError && (
        <p role="alert" className="map-location-error">
          {t(distanceError)}
        </p>
      )}


      {/* Neighborhood and price filters */}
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


        <div className="rating-filter">
          <label htmlFor="map-min-rating">
            {t("map.minimumRating")}
          </label>

          <select
            id="map-min-rating"
            value={minRating}
            onChange={(event) => setMinRating(event.target.value)}
          >
            <option value="">
              {t("map.anyRating")}
            </option>
            <option value="3">3+ ★</option>
            <option value="3.5">3.5+ ★</option>
            <option value="4">4+ ★</option>
            <option value="4.5">4.5+ ★</option>
            <option value="5">5 ★</option>
          </select>
        </div>

      </div>

      {/* Amenity filters */}
      <AmenityFilter
        selectedAmenities={selectedAmenities}
        onChange={setSelectedAmenities}
      />

      {neighborhoodError && (
        <p role="alert">
          {t("map.neighborhoodError", {
            defaultValue: "Could not load neighborhoods.",
          })}
        </p>
      )}

      {/* Interactive café map */}
      <CafeMap
        selectedAmenities={selectedAmenities}
        selectedNeighborhood={activeNeighborhood}
        selectedMaxPrice={selectedMaxPrice}
        selectedCafe={selectedNearbyCafe ?? selectedCafe}
        searchQuery={debouncedSearchQuery}
        language={language}
        userCoordinates={
          showUserLocation ||
          maxDistanceKm !== null ||
          distanceSortOrder !== "none"
            ? coordinates
            : null
        }
        showUserLocation={showUserLocation}
        maxDistanceKm={maxDistanceKm}
        distanceSortOrder={distanceSortOrder}
        minRating={minRating}
      />

      {/* Nearby cafés results, displayed below the map */}
      {showNearbyCafes && (
        <section className="map-nearby-results">
          <h2>{t("map.nearbyTitle")}</h2>

          {nearbyCafes.length === 0 ? (
            <p>{t("map.noNearbyCafes")}</p>
          ) : (
            <ul>
              {nearbyCafes.map((cafe) => (
                <li key={cafe.id ?? cafe.cafe_id}>
                  <button
                    type="button"
                    className="map-nearby-cafe-button"
                    onClick={() =>
                      setSelectedNearbyCafe(cafe)
                    }
                  >
                    <strong>{cafe.name}</strong>

                    <span>{cafe.neighborhood}</span>

                    <span>
                      {t("map.distanceAway", {
                        distance: cafe.distance_km,
                      })}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}

export default MapPage;