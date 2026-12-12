import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { getFavorites,addFavorite,removeFavorite,} from "../services/favoritesService";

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

function getLocalizedValue(cafe, field, language) {
  return (
    cafe[`${field}_${language}`] ||
    cafe[field] ||
    cafe[`${field}_en`] ||
    cafe[`${field}_ka`] ||
    ""
  );
}

function getCafeImages(cafe) {
  const imageData = cafe?.image_urls ?? cafe?.image_url;

  const images = Array.isArray(imageData)
    ? imageData
    : [imageData];

  return images
    .map((image) => {
      if (typeof image === "string") {
        return image;
      }

      return (
        image?.url ||
        image?.image_url ||
        image?.path
      );
    })
    .filter(Boolean);
}

function getAmenityKey(amenity) {
  const value = amenity.toLowerCase();

  if (value.includes("wifi")) return "wifi";
  if (value.includes("quiet") || value.includes("noise")) {
    return "quiet";
  }
  if (value.includes("laptop")) return "laptop_friendly";
  if (value.includes("outdoor")) return "outdoor_seating";
  if (value.includes("pet")) return "pet_friendly";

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
  const { t, i18n } = useTranslation();

  const cafe = location.state?.cafe;
  const cafeId = cafe?.id ?? cafe?.cafe_id;

  const [favoriteError, setFavoriteError] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const language =
    i18n.resolvedLanguage === "ka" ? "ka" : "en";

  const cafeImages = getCafeImages(cafe);

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(true);
  const [favoriteSubmitting, setFavoriteSubmitting] = useState(false);
useEffect(() => {
  let active = true;

  async function checkFavorite() {
    const token = localStorage.getItem("authToken");

    if (!token || !cafeId) {
      setIsFavorite(false);
      setFavoriteLoading(false);
      return;
    }

    setFavoriteLoading(true);

    try {
      const data = await getFavorites(token, language);

      if (active) {
        setIsFavorite(
          data.results.some(
            (favoriteCafe) =>
              favoriteCafe.cafe_id === Number(cafeId)
          )
        );
      }
    } catch (error) {
      if (active) {
        setIsFavorite(false);
        setFavoriteError(error.message);
      }
    } finally {
      if (active) {
        setFavoriteLoading(false);
      }
    }
  }

  checkFavorite();

  return () => {
    active = false;
  };
}, [cafeId, language]);
function showPreviousImage() {
  setCurrentImageIndex((currentIndex) =>
    currentIndex === 0
      ? cafeImages.length - 1
      : currentIndex - 1
  );
}
  function showNextImage() {
    setCurrentImageIndex((currentIndex) =>
      currentIndex === cafeImages.length - 1
        ? 0
        : currentIndex + 1
    );
  }

  async function toggleFavorite() {
  const token = localStorage.getItem("authToken");

  if (!token) {
    setFavoriteError(
      t(
        "favorites.loginRequired",
        "You should be logged in to save favorites."
      )
    );
    return;
  }

  if (!cafeId || favoriteLoading || favoriteSubmitting) {
    return;
  }

  setFavoriteSubmitting(true);
  setFavoriteError("");

  try {
    if (isFavorite) {
      await removeFavorite(token, cafeId);
      setIsFavorite(false);
    } else {
      await addFavorite(token, Number(cafeId));
      setIsFavorite(true);
    }
  } catch (error) {
    setFavoriteError(error.message);
  } finally {
    setFavoriteSubmitting(false);
  }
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

  const cafeName = getLocalizedValue(
    cafe,
    "name",
    language
  );

  const cafeDescription = getLocalizedValue(
    cafe,
    "description",
    language
  );

  const neighborhoodValue = getLocalizedValue(
    cafe,
    "neighborhood",
    language
  );

  const address = getLocalizedValue(
    cafe,
    "address",
    language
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
    <main className="cafe-details-page">
      <Link to="/cafe" className="back-button">
        {t("cafeDetails.back")}
      </Link>

      <section className="cafe-details-card">
        <div className="cafe-details-image-section">
  <div className="cafe-image-carousel">
    <img
      src={
        cafeImages[currentImageIndex] ||
        "/cafe-image.jpg"
      }
      alt={cafeName}
    />

    {cafeImages.length > 1 && (
      <>
        <button
          type="button"
          className="image-arrow image-arrow-left"
          onClick={showPreviousImage}
          aria-label="Previous image"
        >
          ‹
        </button>

        <button
          type="button"
          className="image-arrow image-arrow-right"
          onClick={showNextImage}
          aria-label="Next image"
        >
          ›
        </button>

        <span className="image-counter">
          {currentImageIndex + 1} / {cafeImages.length}
        </span>
      </>
    )}
  </div>
</div>

        <div className="cafe-details-info">
          <h1>{cafeName}</h1>

          {cafeDescription && (
            <p className="cafe-details-description">
              {cafeDescription}
            </p>
          )}

          <Link
            to="/map"
            state={{ selectedCafe: cafe }}
            className="location-map-link"
            title={t(
              "cafeDetails.viewOnMap",
              "View café on map"
            )}
          >
            <DetailRow
              icon="location-icon.png"
              label={`${t(
                "cafeDetails.location"
              )}: `}
            >
              {neighborhood}
            </DetailRow>
          </Link>

          <DetailRow
            icon="location-icon.png"
            label={`${t(
              "cafeDetails.address"
            )}: `}
          >
            {address || "—"}
          </DetailRow>

          <DetailRow
            icon="time-icon.png"
            label={`${t(
              "cafeDetails.openingHours"
            )}: `}
          >
            {cafe.opening_hours || "—"}
          </DetailRow>

          <div className="detail-row">
            <span className="star-icon">★</span>

            <p>
              <strong>
                {t("cafeDetails.rating")}:{" "}
              </strong>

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
                <div
                  className="amenity-item"
                  key={amenity}
                >
                  <img
                    src={`/icons/${getAmenityIcon(
                      amenity
                    )}`}
                    alt=""
                    className="amenity-icon"
                  />

                  <span>
                    {t(
                      `amenityFilter.options.${getAmenityKey(
                        amenity
                      )}`,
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
              label={`${t(
                "cafeDetails.reviews"
              )}: `}
            >
              {t("cafeDetails.viewReviews")}
            </DetailRow>
          </Link>

          <DetailRow
            icon="money-icon.png"
            label={`${t(
              "cafeDetails.priceLevel"
            )}: `}
          >
            {cafe.price_level}
          </DetailRow>

          <div className="favorite-action">
            <button
              type="button"
              className={`favorite-button ${
                isFavorite ? "is-favorite" : ""
              }`}
              onClick={toggleFavorite}
              disabled={favoriteLoading || favoriteSubmitting}
              aria-label={
                isFavorite
                  ? t("cafeDetails.removeFavorite")
                  : t("cafeDetails.addFavorite")
              }
            >
              {isFavorite ? "♥" : "♡"}
            </button>

            {favoriteError && (
              <p
                role="alert"
                className="favorite-login-error"
              >
                {favoriteError}
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default CafeDetails;
