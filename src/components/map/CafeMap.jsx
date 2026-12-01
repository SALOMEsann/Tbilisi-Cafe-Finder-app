import { useEffect, useState } from "react";
import { Link } from "react-router";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import { getCafes } from "../../services/cafeService";

import "leaflet/dist/leaflet.css";
import "./CafeMap.css";
import { cafeMarkerIcon } from "./leafletIcons.js";

const TBILISI_CENTER = [41.7151, 44.8271];

export default function CafeMap({
  selectedAmenities = [],
  selectedNeighborhood = "",
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cafes, setCafes] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const loadedCafes = await getCafes(selectedAmenities, selectedNeighborhood);

        if (!Array.isArray(loadedCafes)) {
          throw new Error("Invalid café data");
        }

        if (active) {
          setCafes(loadedCafes);
        }
      } catch {
        if (active) {
          setError("Map data could not be loaded.");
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
  }, [selectedAmenities, selectedNeighborhood]);

  if (loading) {
    return <p role="status">Loading map...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  const validCafes = cafes.filter(
    (cafe) =>
      Number.isFinite(cafe.latitude) &&
      Number.isFinite(cafe.longitude) &&
      cafe.latitude >= -90 &&
      cafe.latitude <= 90 &&
      cafe.longitude >= -180 &&
      cafe.longitude <= 180
  );

  const filteredCafes = validCafes.filter((cafe) => {
    const searchableText = `
      ${cafe.name || ""}
      ${cafe.neighborhood || ""}
    `.toLowerCase();

    return searchableText.includes(searchTerm.toLowerCase());
  });

  function handleSearch(event) {
    event.preventDefault();
    setSearchTerm(searchInput);
  }

  return (
    <div className="map-content">
      <form className="map-search-row" onSubmit={handleSearch}>
        <input
          className="map-search"
          type="search"
          placeholder="Search for location"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />

        <button className="map-search-button" type="submit" aria-label="Search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10" cy="10" r="6" />
            <line x1="15" y1="15" x2="21" y2="21" />
          </svg>
        </button>
      </form>

      <MapContainer
        center={TBILISI_CENTER}
        zoom={13}
        className="cafe-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {filteredCafes.map((cafe) => (
          <Marker
            key={cafe.id}
            position={[cafe.latitude, cafe.longitude]}
            icon={cafeMarkerIcon}
          />
        ))}
      </MapContainer>

      {searchTerm.trim() !== "" && (
  <section className="map-cafe-list">
    {filteredCafes.length > 0 ? (
      filteredCafes.map((cafe) => (
        <article className="map-cafe-card" key={cafe.id}>
          <img src="/cafe-image.jpg" alt={cafe.name} />

          <h2>{cafe.name}</h2>
          <p>Location: {cafe.neighborhood}</p>

          <p className="map-rating">
            ★★★★★ {cafe.average_rating ?? "No rating yet"}
          </p>

          <Link to="/cafe-details" className="details-button">
            See details
          </Link>
        </article>
      ))
    ) : (
      <p>No cafés found in that neighborhood.</p>
    )}
  </section>
)}
    </div>
  );
}