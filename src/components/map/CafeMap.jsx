import { useEffect, useState } from "react";
import { Link } from "react-router";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  LayersControl,
  useMap,
} from "react-leaflet";

import { useTranslation } from "react-i18next";
import { getCafes } from "../../services/cafeService";

import "leaflet/dist/leaflet.css";
import "./CafeMap.css";
import { cafeMarkerIcon } from "./leafletIcons.js";

const TBILISI_CENTER = [41.7151, 44.8271];
const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_API_KEY;

function FocusSelectedCafe({ cafe }) {
  const map = useMap();

  useEffect(() => {
    if (!cafe) {
      return;
    }

    const latitude = Number(cafe.latitude);
    const longitude = Number(cafe.longitude);

    if (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude)
    ) {
      map.setView([latitude, longitude], 16);
    }
  }, [cafe, map]);

  return null;
}

export default function CafeMap({
  selectedAmenities = [],
  selectedNeighborhood = "",
  searchTerm = "",
  selectedMaxPrice = "",
  selectedCafe = null,
  searchQuery = "",
}) {
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [cafes, setCafes] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError(false);

      try {
        const loadedCafes = await getCafes(
          selectedAmenities,
          selectedNeighborhood,
          selectedMaxPrice,
          searchQuery
        );

        if (!Array.isArray(loadedCafes)) {
          throw new Error("Invalid café data");
        }

        if (active) {
          setCafes(loadedCafes);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [
    selectedAmenities,
    selectedNeighborhood,
    selectedMaxPrice,
    searchQuery,
  ]);

  const validCafes = cafes.filter((cafe) => {
    const latitude = Number(cafe.latitude);
    const longitude = Number(cafe.longitude);

    return (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    );
  });

  const filteredCafes = validCafes.filter((cafe) => {
    const searchableText = `
      ${cafe.name || ""}
      ${cafe.neighborhood || ""}
    `.toLowerCase();

    return searchableText.includes(
      searchTerm.toLowerCase()
    );
  });

  return (
    <div className="map-wrapper">
      {loading && (
        <p role="status">
          {t("mapControls.loading")}
        </p>
      )}

      {error && (
        <p role="alert">
          {t("mapControls.error")}{" "}
          {t("mapControls.showingPrevious")}
        </p>
      )}

      <MapContainer
        center={TBILISI_CENTER}
        zoom={13}
        className="cafe-map"
      >
        <FocusSelectedCafe cafe={selectedCafe} />

        <LayersControl position="topright">
          <LayersControl.BaseLayer
            checked
            name={t("mapControls.styles.standard")}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>

          <LayersControl.BaseLayer
            name={t("mapControls.styles.humanitarian")}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors, Humanitarian OpenStreetMap Team"
              url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>

          {MAPTILER_KEY && (
            <LayersControl.BaseLayer
              name={t("mapControls.styles.satellite")}
            >
              <TileLayer
                url={`https://api.maptiler.com/maps/satellite-v4/{z}/{x}/{y}.jpg?key=${MAPTILER_KEY}`}
                attribution='&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a>'
                tileSize={512}
                zoomOffset={-1}
                maxZoom={20}
              />
            </LayersControl.BaseLayer>
          )}

          <LayersControl.BaseLayer
            name={t("mapControls.styles.terrain")}
          >
            <TileLayer
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              attribution="Map data: © OpenStreetMap contributors | Map style: © OpenTopoMap"
              maxNativeZoom={17}
              maxZoom={19}
            />
          </LayersControl.BaseLayer>
        </LayersControl>

        {filteredCafes.map((cafe) => {
          const cafeId = cafe.id ?? cafe.cafe_id;

          return (
            <Marker
              key={cafeId}
              position={[
                Number(cafe.latitude),
                Number(cafe.longitude),
              ]}
              icon={cafeMarkerIcon}
            >
              <Popup>
                <div className="map-marker-popup">
                  <h3>{cafe.name}</h3>

                  <p>
                    {t("cafe.location")}:{" "}
                    {cafe.neighborhood}
                  </p>

                  <Link
                    to={`/cafe-details/${cafeId}`}
                    state={{ cafe }}
                    className="details-button"
                  >
                    {t("cafe.details")}
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {searchTerm.trim() !== "" && (
        <section className="map-cafe-list">
          {filteredCafes.length > 0 ? (
            filteredCafes.map((cafe) => {
              const cafeId = cafe.id ?? cafe.cafe_id;

              return (
                <article
                  className="map-cafe-card"
                  key={cafeId}
                >
                  <img
                    src={cafe.image_url || "/cafe-image.jpg"}
                    alt={cafe.name}
                  />

                  <h2>{cafe.name}</h2>

                  <p>
                    {t("cafe.location")}:{" "}
                    {cafe.neighborhood}
                  </p>

                  <p className="map-rating">
                    ★★★★★{" "}
                    {cafe.average_rating ??
                      t("cafe.noRating")}
                  </p>

                  <Link
                    to={`/cafe-details/${cafeId}`}
                    state={{ cafe }}
                    className="details-button"
                  >
                    {t("cafe.details")}
                  </Link>
                </article>
              );
            })
          ) : (
            <p>{t("cafe.noResults")}</p>
          )}
        </section>
      )}
    </div>
  );
}