import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import AmenityFilter from "../components/AmenityFilter";
import NeighborhoodFilter from "../components/NeighborhoodFilter";
import PriceFilter from "../components/PriceFilter";
import CafeSearch from "../components/CafeSearch";
import useDebounce from "../hooks/useDebounce";
import { getCafes, getNeighborhoods } from "../services/cafeService";

function Cafe() {
  const { t } = useTranslation();
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("");
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [neighborhoodError, setNeighborhoodError] = useState(null);
  const [selectedMaxPrice, setSelectedMaxPrice] = useState("");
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

  useEffect(() => {
    let active = true;

    async function loadCafes() {
      setLoading(true);
      setError(null);

      try {
        const results = await getCafes(
          selectedAmenities,
          selectedNeighborhood,
          selectedMaxPrice,
          debouncedSearchQuery
      );

        if (active) {
          setCafes(results);
        }
      } catch {
        if (active) {
          setError(true);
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
  }, [selectedAmenities, selectedNeighborhood, selectedMaxPrice, debouncedSearchQuery]);

  return (
    <main className="page-content">
      <h1>{t("cafe.title")}</h1>

      <p>{t("cafe.description")}</p>

      <NeighborhoodFilter
        neighborhoods={neighborhoods}
        selectedNeighborhood={selectedNeighborhood}
        onChange={setSelectedNeighborhood}
      />

      {neighborhoodError && (
        <p role="alert">{t("cafe.neighborhoodError")}</p>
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

      {loading && (
        <p role="status">{t("cafe.loading")}</p>
      )}

      {error && (
        <p role="alert">{t("cafe.error")}</p>
      )}

      {!loading && !error && (
        <section aria-label={t("cafe.results", { count: cafes.length })}>
          <h2>{t("cafe.results", { count: cafes.length })}</h2>

          {cafes.length === 0 ? (
            <p>{t("cafe.noResults")}</p>
          ) : (
            <div className="cafe-list">
              {cafes.map((cafe) => (
                <article
                  key={cafe.id}
                  className="cafe-card"
                >
                  <h3>{cafe.name}</h3>

                  <p>
                    {t(`neighborhoodNames.${cafe.neighborhood}`, {
                      defaultValue: cafe.neighborhood,
                    })}
                  </p>

                  <p>{cafe.description}</p>

                  <p>Price level: {t(`cafe.priceLevel`, { level: cafe.price_level })}</p>

                  <h4>{t("cafe.amenities")}</h4>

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