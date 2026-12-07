import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, LayersControl } from "react-leaflet";
import { getCafes } from "../../services/cafeService";
import { useTranslation } from "react-i18next";

import "leaflet/dist/leaflet.css";
import "./CafeMap.css";
import { cafeMarkerIcon } from "./leafletIcons.js";

const TBILISI_CENTER = [41.7151, 44.8271];
const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_API_KEY;

export default function CafeMap({
  selectedAmenities = [],
  selectedNeighborhood = "",
  selectedMaxPrice = "",
  searchQuery = "",
}) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cafes, setCafes] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const loadedCafes = await getCafes(selectedAmenities, selectedNeighborhood, selectedMaxPrice, searchQuery);

        if (!Array.isArray(loadedCafes)) {
          throw new Error(true);
        }

        if (active) {
          setCafes(loadedCafes);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [selectedAmenities, selectedNeighborhood, selectedMaxPrice, searchQuery]);

const validCafes = cafes.filter((cafe) => {
  return (
  Number.isFinite(cafe.latitude) &&
  Number.isFinite(cafe.longitude) &&
  cafe.latitude >= -90 &&
  cafe.latitude <= 90 &&
  cafe.longitude >= -180 &&
  cafe.longitude <= 180
  );
});

  return (
    <div className="map-wrapper">
      {loading && (
        <p role="status">{t("mapControls.loading")}</p>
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
        
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name={t("mapControls.styles.standard")}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>

          <LayersControl.BaseLayer name={t("mapControls.styles.humanitarian")}>
            <TileLayer
              attribution='&copy; OpenStreetMap contributors, Humanitarian OpenStreetMap Team style hosted by OpenStreetMap France'
              url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          {MAPTILER_KEY && (
            <LayersControl.BaseLayer name={t("mapControls.styles.satellite")}>
              <TileLayer
                url={`https://api.maptiler.com/maps/satellite-v4/{z}/{x}/{y}.jpg?key=${MAPTILER_KEY}`}
                attribution='&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a>'
                tileSize={512}
                zoomOffset={-1}
                maxZoom={20}
              />
            </LayersControl.BaseLayer>
          )}
          <LayersControl.BaseLayer name={t("mapControls.styles.terrain")}>
            <TileLayer
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Map style: &copy; <a href="https://opentopomap.org/">OpenTopoMap</a> (CC-BY-SA)'
              maxNativeZoom={17}
              maxZoom={19}
            />
          </LayersControl.BaseLayer>
        </LayersControl>


        {validCafes.map((cafe) => (
          <Marker
          key={cafe.id}
          position={[cafe.latitude, cafe.longitude]}
          icon={cafeMarkerIcon}
          />
        ))}
      </MapContainer>
    </div>
  );
}
