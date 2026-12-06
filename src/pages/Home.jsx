import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { sampleCafes } from "../data/sampleCafes";

function Home() {
  const { t } = useTranslation();

  const topCafes = [...sampleCafes]
    .filter((cafe) => cafe.average_rating !== null)
    .sort((a, b) => b.average_rating - a.average_rating)
    .slice(0, 3);

  return (
    <main className="home-page">
      <section className="hero-section">
        <h1>{t("home.welcome")}</h1>

        <p>{t("home.description")}</p>

        <Link to="/cafe" className="browsing-button">
          {t("home.browseButton")}
        </Link>
      </section>

      <section className="featured-cafes">
        <h2 className="top-picks-title">Top Picks</h2>

        <div className="featured-grid">
          {topCafes.map((cafe) => (
            <article
              className="featured-card"
              key={cafe.id}
            >
              <img
                src={cafe.image_url || "/cafe-image.jpg"}
                alt={cafe.name}
              />

              <div className="featured-card-content">
                <h2>{cafe.name}</h2>

                <p>Location: {cafe.neighborhood}</p>

                <p className="cafe-rating">
                  <span className="stars">★★★★★</span>{" "}
                  {cafe.average_rating}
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
      </section>
    </main>
  );
}

export default Home;