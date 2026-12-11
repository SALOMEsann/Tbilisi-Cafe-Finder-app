import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

function Favorites() {
  const { t, i18n } = useTranslation();

  const [favoriteCafes, setFavoriteCafes] = useState(() => {
    return JSON.parse(
      localStorage.getItem("favoriteCafes") || "[]"
    );
  });

  const language =
    i18n.resolvedLanguage === "ka" ? "ka" : "en";

  function getLocalizedValue(cafe, field) {
    return (
      cafe[`${field}_${language}`] ||
      cafe[field] ||
      cafe[`${field}_en`] ||
      cafe[`${field}_ka`] ||
      ""
    );
  }

  function removeFavorite(cafeId) {
    const updatedFavorites = favoriteCafes.filter(
      (cafe) => (cafe.id ?? cafe.cafe_id) !== cafeId
    );

    setFavoriteCafes(updatedFavorites);

    localStorage.setItem(
      "favoriteCafes",
      JSON.stringify(updatedFavorites)
    );
  }

  return (
    <main className="favorites-page">
      <h1 className="favorites-title">
        {t("favorites.title")}
      </h1>

      {favoriteCafes.length === 0 ? (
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
      ) : (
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
                  onClick={() => removeFavorite(cafeId)}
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