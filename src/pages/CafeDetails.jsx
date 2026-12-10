import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";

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

function getAmenityKey(amenity) {
  const value = amenity.toLowerCase();

  if (value.includes("wifi")) {
    return "wifi";
  }

  if (value.includes("quiet") || value.includes("noise")) {
    return "quiet";
  }

  if (value.includes("laptop")) {
    return "laptop_friendly";
  }

  if (value.includes("outdoor")) {
    return "outdoor_seating";
  }

  if (value.includes("pet")) {
    return "pet_friendly";
  }

  return amenity;
}

function getAmenityIcon(amenity) {
  const value = amenity.toLowerCase();

  if (value.includes("wifi")) return "wifi-icon.png";
  if (value.includes("quiet") || value.includes("noise")) {
    return "noise-icon.png";
  }
  if (value.includes("laptop")) return "laptop-icon.png";
  if (value.includes("outdoor")) return "food-icon.png";
  if (value.includes("pet")) return "pet-icon.png";

  return "wifi-icon.png";
}

function CafeDetails() {
  const location = useLocation();
  const { t } = useTranslation();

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
        <h1>{t("cafeDetails.notFound")}</h1>

        <Link to="/cafe" className="back-button">
          {t("cafeDetails.back")}
        </Link>
      </main>
    );
  }

  const neighborhood = t(
    `neighborhoodNames.${cafe.neighborhood}`,
    {
      defaultValue: cafe.neighborhood,
    }
  );

  return (
    <main className="cafe-details-page">
      <Link to="/cafe" className="back-button">
        {t("cafeDetails.back")}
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

          <Link
  to="/map"
  state={{ selectedCafe: cafe }}
  className="location-map-link"
  title={t("cafeDetails.viewOnMap", "View café on map")}
>
  <DetailRow
    icon="location-icon.png"
    label={`${t("cafeDetails.location")}: `}
  >
    {neighborhood}
  </DetailRow>
</Link>

          <DetailRow
            icon="location-icon.png"
            label={`${t("cafeDetails.address")}: `}
          >
            {cafe.address || "—"}
          </DetailRow>

          <DetailRow
            icon="time-icon.png"
            label={`${t("cafeDetails.openingHours")}: `}
          >
            {cafe.opening_hours || "—"}
          </DetailRow>

          <div className="detail-row">
            <span className="star-icon">★</span>

            <p>
              <strong>{t("cafeDetails.rating")}: </strong>

              {cafe.average_rating == null ? (
                t("cafeDetails.noRating")
              ) : (
                <>
                  <span className="stars">★★★★★</span>{" "}
                  {cafe.average_rating}
                </>
              )}
            </p>
          </div>

          <section className="details-amenities">
            <h3>{t("cafeDetails.amenities")}</h3>

            <div className="amenities-grid">
              {(cafe.amenities || []).map((amenity) => (
                <div className="amenity-item" key={amenity}>
                  <img
                    src={`/icons/${getAmenityIcon(amenity)}`}
                    alt=""
                    className="amenity-icon"
                  />

                  <span>
                    {t(
  `amenityFilter.options.${getAmenityKey(amenity)}`,
  {
    defaultValue: amenity,
  }
)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <Link
            to="/reviews"
            state={{ cafe }}
            className="reviews-link"
          >
            <DetailRow
              icon="reviews-icon.png"
              label={`${t("cafeDetails.reviews")}: `}
            >
              {t("cafeDetails.viewReviews")}
            </DetailRow>
          </Link>

          <DetailRow
            icon="money-icon.png"
            label={`${t("cafeDetails.priceLevel")}: `}
          >
            {cafe.price_level}
          </DetailRow>

          <button
            type="button"
            className={`favorite-button ${
              isFavorite ? "is-favorite" : ""
            }`}
            onClick={toggleFavorite}
            aria-label={
              isFavorite
                ? t("cafeDetails.removeFavorite")
                : t("cafeDetails.addFavorite")
            }
          >
            {isFavorite ? "♥" : "♡"}
          </button>
        </div>
      </section>
    </main>
  );
}

export default CafeDetails;