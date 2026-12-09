import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

function Favorites() {
  const { t } = useTranslation();

  const [favoriteCafes, setFavoriteCafes] = useState(() => {
    return JSON.parse(
      localStorage.getItem("favoriteCafes") || "[]"
    );
  });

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
          <h2>No favorite cafés yet</h2>

          <p>
            {t(
              "favorites.description",
              "Click the heart on a café details page to save it here."
            )}
          </p>

          <Link
            to="/cafe"
            className="browse-favorites-button"
          >
            Browse cafés
          </Link>
        </section>
      ) : (
        <section className="favorites-list">
          {favoriteCafes.map((cafe) => {
            const cafeId = cafe.id ?? cafe.cafe_id;

            return (
              <article
                className="favorite-row"
                key={cafeId}
              >
                <img
                  src={cafe.image_url || "/cafe-image.jpg"}
                  alt={cafe.name}
                  className="favorite-image"
                />

                <div className="favorite-information">
                  <h2>{cafe.name}</h2>
                  <p>Location: {cafe.neighborhood}</p>
                  <p>{cafe.description}</p>
                </div>

                <Link
                  to={`/cafe-details/${cafeId}`}
                  state={{ cafe }}
                  className="details-button"
                >
                  See details
                </Link>

                <button
                  type="button"
                  className="favorite-heart-button"
                  onClick={() => removeFavorite(cafeId)}
                  aria-label={`Remove ${cafe.name} from favorites`}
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