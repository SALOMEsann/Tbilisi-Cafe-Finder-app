
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import {
  getFavorites,
  removeFavorite,
} from "../services/favoritesService";

function Favorites() {
  const { t, i18n } = useTranslation();

  const [favoriteCafes, setFavoriteCafes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const language =
    i18n.resolvedLanguage === "ka" ? "ka" : "en";

  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      const token = localStorage.getItem("authToken");

      setLoading(true);
      setError("");

      if (!token) {
        setFavoriteCafes([]);
        setLoading(false);
        return;
      }

      try {
        const data = await getFavorites(token, language);

        if (active) {
          setFavoriteCafes(data.results);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
          setFavoriteCafes([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFavorites();

    return () => {
      active = false;
    };
  }, [language]);

  function getLocalizedValue(cafe, field) {
    return (
      cafe[`${field}_${language}`] ||
      cafe[field] ||
      cafe[`${field}_en`] ||
      cafe[`${field}_ka`] ||
      ""
    );
  }

  async function handleRemoveFavorite(cafeId) {
    const token = localStorage.getItem("authToken");

    try {
      setError("");

      await removeFavorite(token, cafeId);

      setFavoriteCafes((previous) =>
        previous.filter(
          (cafe) =>
            (cafe.id ?? cafe.cafe_id) !== cafeId
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="favorites-page">
      <h1 className="favorites-title">
        {t("favorites.title")}
      </h1>

      {loading && (
        <p>Loading favorites...</p>
      )}

      {error && (
        <p role="alert" className="review-error">
          {error}
        </p>
      )}

      {!loading && !error && favoriteCafes.length === 0 && (
        <section className="favorites-empty">
          <h2>{t("favorites.emptyTitle")}</h2>

          <p>
            {t(
              "favorites.emptyDescription",
              "The cafés you save will appear here."
            )}
          </p>

          <Link
            to="/cafe"
            className="browse-favorites-button"
          >
            {t("favorites.browse", "Browse cafés")}
          </Link>
        </section>
      )}

      {!loading && favoriteCafes.length > 0 && (
        <section className="favorites-list">
          {favoriteCafes.map((cafe) => {
            const cafeId = cafe.id ?? cafe.cafe_id;

            const cafeName = getLocalizedValue(
              cafe,
              "name"
            );

            const cafeDescription = getLocalizedValue(
              cafe,
              "description"
            );

            const neighborhoodValue = getLocalizedValue(
              cafe,
              "neighborhood"
            );

            const neighborhood =
              language === "ka"
                ? neighborhoodValue
                : t(
                    `neighborhoodNames.${neighborhoodValue}`,
                    {
                      defaultValue: neighborhoodValue,
                    }
                  );

            return (
              <article
                className="favorite-row"
                key={cafeId}
              >
                <img
                  src={
                    cafe.image_url ||
                    cafe.imageUrl ||
                    "/cafe-image.jpg"
                  }
                  alt={cafeName}
                  className="favorite-image"
                />

                <div className="favorite-information">
                  <h2>{cafeName}</h2>

                  <p>
                    {t("cafe.location")}:{" "}
                    {neighborhood}
                  </p>

                  <p>{cafeDescription}</p>
                </div>

                <Link
                  to={`/cafe-details/${cafeId}`}
                  state={{ cafe }}
                  className="details-button"
                >
                  {t("cafe.details")}
                </Link>

                <button
                  type="button"
                  className="favorite-heart-button"
                  onClick={() =>
                    handleRemoveFavorite(cafeId)
                  }
                  aria-label={`${t(
                    "favorites.remove",
                    "Remove"
                  )} ${cafeName}`}
                >
                  ♥
                </button>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default Favorites;
