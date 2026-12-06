import { useState } from "react";
import { Link, useLocation } from "react-router";

function DetailRow({ icon, label, children }) {
  return (
    <div className="detail-row">
      <img src={`/icons/${icon}`} alt="" />

      <p>
        <strong>{label}</strong>
        {children}
      </p>
    </div>
  );
}

function CafeDetails() {
  const location = useLocation();
  const cafe = location.state?.cafe;
  const cafeId = cafe?.id ?? cafe?.cafe_id;

  const [isFavorite, setIsFavorite] = useState(() => {
    const savedFavorites = JSON.parse(
      localStorage.getItem("favoriteCafes") || "[]"
    );

    return savedFavorites.some(
      (favoriteCafe) =>
        (favoriteCafe.id ?? favoriteCafe.cafe_id) === cafeId
    );
  });

  function toggleFavorite() {
    const savedFavorites = JSON.parse(
      localStorage.getItem("favoriteCafes") || "[]"
    );

    const alreadyFavorite = savedFavorites.some(
      (favoriteCafe) =>
        (favoriteCafe.id ?? favoriteCafe.cafe_id) === cafeId
    );

    const updatedFavorites = alreadyFavorite
      ? savedFavorites.filter(
          (favoriteCafe) =>
            (favoriteCafe.id ?? favoriteCafe.cafe_id) !== cafeId
        )
      : [...savedFavorites, cafe];

    localStorage.setItem(
      "favoriteCafes",
      JSON.stringify(updatedFavorites)
    );

    setIsFavorite(!alreadyFavorite);
  }

  if (!cafe) {
    return (
      <main className="cafe-details-page">
        <h1>Café not found</h1>

        <Link to="/cafe" className="back-button">
          Back to browsing
        </Link>
      </main>
    );
  }

  return (
    <main className="cafe-details-page">
      <Link to="/cafe" className="back-button">
        Back to browsing
      </Link>

      <section className="cafe-details-card">
        <div className="cafe-details-image-section">
          <img
            src={cafe.image_url || "/cafe-image.jpg"}
            alt={cafe.name}
          />
        </div>

        <div className="cafe-details-info">
          <h1>{cafe.name}</h1>

          <DetailRow
            icon="location-icon.png"
            label="Location: "
          >
            {cafe.neighborhood}
          </DetailRow>

          <DetailRow
            icon="location-icon.png"
            label="Address: "
          >
            {cafe.address}
          </DetailRow>

          <DetailRow
            icon="time-icon.png"
            label="Opening hours: "
          >
            {cafe.opening_hours}
          </DetailRow>

          <div className="detail-row">
            <span className="star-icon">★</span>

            <p>
              <strong>Rating:</strong> No ratings yet
            </p>
          </div>

          <Link
            to="/reviews"
            state={{ cafe }}
            className="reviews-link"
          >
            <DetailRow
              icon="reviews-icon.png"
              label="Reviews: "
            >
              View reviews
            </DetailRow>
          </Link>

          <DetailRow
            icon="money-icon.png"
            label="Price level: "
          >
            {cafe.price_level}
          </DetailRow>

          <button
            type="button"
            className={`favorite-button ${
              isFavorite ? "is-favorite" : ""
            }`}
            onClick={toggleFavorite}
            aria-label="Favorite café"
          >
            {isFavorite ? "♥" : "♡"}
          </button>
        </div>
      </section>
    </main>
  );
}

export default CafeDetails;