import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import AmenityFilter from "../components/AmenityFilter";
import NeighborhoodFilter from "../components/NeighborhoodFilter";
import PriceFilter from "../components/PriceFilter";
import {
  getCafes,
  getNeighborhoods,
} from "../services/cafeService";

function Cafe() {
  const { t } = useTranslation();

  const [selectedAmenities, setSelectedAmenities] =
    useState([]);

  const [selectedNeighborhood, setSelectedNeighborhood] =
    useState("");

  const [selectedMaxPrice, setSelectedMaxPrice] =
    useState("");

  const [neighborhoods, setNeighborhoods] =
    useState([]);

  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [neighborhoodError, setNeighborhoodError] =
    useState(false);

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

  useEffect(() => {
    let active = true;

    async function loadCafes() {
      setLoading(true);
      setError(false);

      try {
        const results = await getCafes(
          selectedAmenities,
          selectedNeighborhood,
          selectedMaxPrice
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
  }, [
    selectedAmenities,
    selectedNeighborhood,
    selectedMaxPrice,
  ]);

  const filteredCafes = cafes.filter((cafe) => {
    const search = searchTerm.toLowerCase();

    return (
      cafe.name?.toLowerCase().includes(search) ||
      cafe.neighborhood?.toLowerCase().includes(search) ||
      cafe.address?.toLowerCase().includes(search)
    );
  });

  return (
    <main className="cafe-page">
      <h1>{t("cafe.title")}</h1>

      <p>{t("cafe.description")}</p>

      {neighborhoodError && (
        <p role="alert">
          {t("cafe.neighborhoodError")}
        </p>
      )}

      <div className="search-row">
        <input
          className="cafe-search"
          type="search"
          placeholder={t("cafe.searchPlaceholder")}
          value={searchTerm}
          onChange={(event) =>
            setSearchTerm(event.target.value)
          }
        />

        <button
          type="button"
          className="search-button"
          aria-label={t("cafe.searchAriaLabel")}
        >
          <svg viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <line
              x1="16"
              y1="16"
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

      {loading && (
        <p role="status">{t("cafe.loading")}</p>
      )}

      {error && (
        <p role="alert">{t("cafe.error")}</p>
      )}

      {!loading && !error && (
        <section
          aria-label={t("cafe.results", {
            count: filteredCafes.length,
          })}
        >
          <h2>
            {t("cafe.results", {
              count: filteredCafes.length,
            })}
          </h2>

          {filteredCafes.length === 0 ? (
            <p>{t("cafe.noResults")}</p>
          ) : (
            <div className="cafe-grid">
              {filteredCafes.map((cafe) => (
                <article
                  className="featured-card"
                  key={cafe.id ?? cafe.cafe_id}
                >
                  <img
                    src={
                      cafe.image_url ||
                      "/cafe-image.jpg"
                    }
                    alt={cafe.name}
                  />

                  <div className="featured-card-content">
                    <h2 title={cafe.name}>{cafe.name}</h2>
                    <p>
                      {t("cafe.location")}:{" "}
                      {t(
                        `neighborhoodNames.${cafe.neighborhood}`,
                        {
                          defaultValue:
                            cafe.neighborhood,
                        }
                      )}
                    </p>

                    <p className="cafe-rating">
                      {cafe.average_rating == null ? (
                        t("cafe.noRating")
                      ) : (
                        <>
                          <span className="stars">
                            ★★★★★
                          </span>{" "}
                          {cafe.average_rating}
                        </>
                      )}
                    </p>

                    <Link
                      to={`/cafe-details/${
                        cafe.id ?? cafe.cafe_id
                      }`}
                      state={{ cafe }}
                      className="details-button"
                    >
                      {t("cafe.details")}
                    </Link>
                  </div>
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