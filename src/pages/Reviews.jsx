import { useState } from "react";
import { Link, useLocation } from "react-router";

function Reviews() {
  const location = useLocation();
  const cafe = location.state?.cafe;

  const reviewKey = cafe ? `reviews-${cafe.id}` : null;

  const [reviews, setReviews] = useState(() => {
    if (!reviewKey) {
      return [];
    }

    return JSON.parse(localStorage.getItem(reviewKey)) || [];
  });

  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");

  if (!cafe) {
    return (
      <main className="reviews-page">
        <h1>Café not found</h1>

        <Link to="/cafe" className="back-button">
          Back to browsing
        </Link>
      </main>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!comment.trim()) {
      return;
    }

    const savedUser = JSON.parse(localStorage.getItem("user"));
    const newReview = {
      id: Date.now(),
      rating: Number(rating),
      comment: comment.trim(),
      reviewer: savedUser?.full_name || "Anonymous user",
    };

    const updatedReviews = [...reviews, newReview];

    setReviews(updatedReviews);
    localStorage.setItem(reviewKey, JSON.stringify(updatedReviews));

    setComment("");
    setRating("5");
  }

  return (
    <main className="reviews-page">
      

      <section className="reviews-card">
        <h1>{cafe.name}</h1>
        <h2>Reviews</h2>

        {reviews.length === 0 ? (
          <p className="no-reviews">No reviews available.</p>
        ) : (
          <div className="reviews-list">
            {reviews.map((review) => (
              <article className="review-item" key={review.id}>
                <p className="review-stars">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </p>

                <p>{review.comment}</p>
                <small>Posted by {review.reviewer}</small>
              </article>
            ))}
          </div>
        )}

        <form className="review-form" onSubmit={handleSubmit}>
          <h3>Add a review</h3>

          <label htmlFor="rating">Rating</label>

          <select
            id="rating"
            value={rating}
            onChange={(event) => setRating(event.target.value)}
          >
            <option value="5">★★★★★ - 5</option>
            <option value="4">★★★★☆ - 4</option>
            <option value="3">★★★☆☆ - 3</option>
            <option value="2">★★☆☆☆ - 2</option>
            <option value="1">★☆☆☆☆ - 1</option>
          </select>

          <label htmlFor="comment">Your review</label>

          <textarea
            id="comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Write your review..."
            rows="5"
            required
          />

          <button type="submit" className="submit-review-button">
            Add review
          </button>
        </form>
      </section>
    </main>
  );
}

export default Reviews;