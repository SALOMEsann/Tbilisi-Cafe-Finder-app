import { Link } from "react-router";
import { sampleCafes } from "../data/sampleCafes";

function Home() {
  const topCafes = [...sampleCafes]
    .filter((cafe) => cafe.average_rating !== null)
    .sort((a, b) => b.average_rating - a.average_rating)
    .slice(0, 3);

  return (
    <main className="home-page">
      <section className="featured-cafes">
        <h1 className="top-picks-title">Top Picks</h1>

        <div className="featured-grid">
          {topCafes.map((cafe) => (
            <article className="featured-card" key={cafe.id}>
              <img
  src={cafe.image_url || "/cafe-image.jpg"}
  alt={cafe.name}
/>

              <div className="featured-card-content">
                

                <h2>{cafe.name}</h2>
                <p>Location: {cafe.neighborhood}</p>

       <p className="cafe-rating">
      {cafe.average_rating === null ? (
        "No rating yet"
      ) : (
        <>
          <span className="stars">★★★★★</span>{" "}
          {cafe.average_rating}
        </>
      )}
    </p>

                <Link
  to={`/cafe-details/${cafe.id}`}
  state={{ cafe }}
  className="details-button"
>
                  See details
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="home-description">
          Tbilisi Café Finder helps you discover cafés in Tbilisi based on
          your location, preferences, price range, and ratings.
        </p>
      </section>
    </main>
  );
}

export default Home;