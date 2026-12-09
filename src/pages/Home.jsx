import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { getCafes } from "../services/cafeService";

function Home() {
  const { t } = useTranslation();
  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCafes() {
      try {
        const results = await getCafes([], "");
        setCafes(results.slice(0, 3));
      } catch {
        setCafes([]);
      } finally {
        setLoading(false);
      }
    }

    loadCafes();
  }, []);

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
        <h2 className="top-picks-title">
          {t("home.topPicks", "Top Picks")}
        </h2>

        {loading ? (
          <p>{t("cafe.loading")}</p>
        ) : (
          <div className="featured-grid">
            {cafes.map((cafe) => (
              <article className="featured-card" key={cafe.id}>
                <img
                  src={cafe.image_url || "/cafe-image.jpg"}
                  alt={cafe.name}
                />

                <div className="featured-card-content">
                  <h2 title={cafe.name}>{cafe.name}</h2>

                  <p>
                    {t("neighborhoodFilter.label")}:{" "}
                    {cafe.neighborhood}
                  </p>

                  <Link
                    to={`/cafe-details/${cafe.id}`}
                    state={{ cafe }}
                    className="details-button"
                  >
                    {t("home.details", "See details")}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Home;