import { useState } from "react";
import { Link } from "react-router";

function Favorites() {
  const [favoriteCafes, setFavoriteCafes] = useState(() => {
    return JSON.parse(
      localStorage.getItem("favoriteCafes") || "[]"
    );
  });

  function removeFavorite(cafeId) {
    const updatedFavorites = favoriteCafes.filter(
      (cafe) => cafe.id !== cafeId
    );

    setFavoriteCafes(updatedFavorites);
    localStorage.setItem(
      "favoriteCafes",
      JSON.stringify(updatedFavorites)
    );
  }

  return (
    <main className="favorites-page">
      <h1 className="favorites-title">my favorites</h1>

      {favoriteCafes.length === 0 ? (
        <section className="favorites-empty">
          <h2>No favorite cafés yet</h2>
          <p>
            Click the heart on a café details page to save it here.
          </p>

          <Link to="/cafe" className="browse-favorites-button">
            Browse cafés
          </Link>
        </section>
      ) : (
        <section className="favorites-list">
          {favoriteCafes.map((cafe) => (
            <article className="favorite-row" key={cafe.id}>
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
      to={`/cafe-details/${cafe.id}`}
      state={{ cafe }}
      className="details-button"
    >
      See details
    </Link>

              <button
                type="button"
                className="favorite-heart-button"
                onClick={() => removeFavorite(cafe.id)}
                aria-label={`Remove ${cafe.name} from favorites`}
              >
                ♥
              </button>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Favorites;