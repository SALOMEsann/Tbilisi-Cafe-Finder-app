import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";

function getLocalizedValue(cafe, field, language) {
  return (
    cafe[`${field}_${language}`] ||
    cafe[field] ||
    cafe[`${field}_en`] ||
    cafe[`${field}_ka`] ||
    ""
  );
}

function Reviews() {
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const cafe = location.state?.cafe;
  const cafeId = cafe?.id ?? cafe?.cafe_id;

  const language =
    i18n.resolvedLanguage === "ka" ? "ka" : "en";

  const cafeName = cafe
    ? getLocalizedValue(cafe, "name", language)
    : "";

  const reviewKey = cafeId
    ? `reviews-${cafeId}`
    : null;

  const [reviews, setReviews] = useState(() => {
    if (!reviewKey) {
      return [];
    }

    return JSON.parse(
      localStorage.getItem(reviewKey) || "[]"
    );
  });

  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  if (!cafe) {
    return (
      <main className="reviews-page">
        <h1>{t("reviews.cafeNotFound")}</h1>

        <Link to="/cafe" className="back-button">
          {t("reviews.backToBrowsing")}
        </Link>
      </main>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    const token = localStorage.getItem("authToken");

    if (!token) {
      setReviewError(
        t(
          "reviews.loginRequired",
          "You should be logged in to add a review."
        )
      );
      return;
    }

    if (!comment.trim()) {
      setReviewError(
        t(
          "reviews.commentRequired",
          "Please write a review."
        )
      );
      return;
    }

    setReviewError("");

    const savedUser = JSON.parse(
      localStorage.getItem("user") || "null"
    );

    const newReview = {
      id: Date.now(),
      rating: Number(rating),
      comment: comment.trim(),
      reviewer:
        savedUser?.full_name ||
        t("reviews.anonymous", "Anonymous user"),
    };

    const updatedReviews = [...reviews, newReview];

    setReviews(updatedReviews);
    localStorage.setItem(
      reviewKey,
      JSON.stringify(updatedReviews)
    );

    setComment("");
    setRating("5");
  }

  return (
    <main className="reviews-page">
      <section className="reviews-card">
        <h1>{cafeName}</h1>

        <h2>{t("reviews.title")}</h2>

        {reviews.length === 0 ? (
          <p className="no-reviews">
            {t("reviews.noReviews")}
          </p>
        ) : (
          <div className="reviews-list">
            {reviews.map((review) => (
              <article
                className="review-item"
                key={review.id}
              >
                <p className="review-stars">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </p>

                <p>{review.comment}</p>

                <small>
                  {t("reviews.postedBy")}{" "}
                  {review.reviewer}
                </small>
              </article>
            ))}
          </div>
        )}

        <form
          className="review-form"
          onSubmit={handleSubmit}
        >
          <h3>{t("reviews.addReview")}</h3>

          <label htmlFor="rating">
            {t("reviews.rating")}
          </label>

          <select
            id="rating"
            value={rating}
            onChange={(event) =>
              setRating(event.target.value)
            }
          >
            <option value="5">★★★★★ - 5</option>
            <option value="4">★★★★☆ - 4</option>
            <option value="3">★★★☆☆ - 3</option>
            <option value="2">★★☆☆☆ - 2</option>
            <option value="1">★☆☆☆☆ - 1</option>
          </select>

          <label htmlFor="comment">
            {t("reviews.yourReview")}
          </label>

          <textarea
            id="comment"
            value={comment}
            onChange={(event) =>
              setComment(event.target.value)
            }
            placeholder={t("reviews.placeholder")}
            rows="5"
            required
          />

          {reviewError && (
            <p
              role="alert"
              className="review-error"
            >
              {reviewError}
            </p>
          )}

          <button
            type="submit"
            className="submit-review-button"
          >
            {t("reviews.submit")}
          </button>
        </form>
      </section>
    </main>
  );
}

export default Reviews;