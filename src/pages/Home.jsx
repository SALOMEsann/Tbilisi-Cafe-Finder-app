import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { getCafes } from "../services/cafeService";

function Home() {
  const { t, i18n } = useTranslation();

  const language = i18n.resolvedLanguage === "ka" ? "ka" : "en";

  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadCafes() {
      setLoading(true);

      try {
        const results = await getCafes(
          [],
          "",
          "",
          "",
          language
        );

        if (active) {
          setCafes(results.slice(0, 3));
        }
      } catch {
        if (active) {
          setCafes([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCafes();

    return () => {
      active = false;
    };
  }, [language]);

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
              <article
                className="featured-card"
                key={cafe.id}
              >
                <img
                  src={cafe.image_url || "/cafe-image.jpg"}
                  alt={cafe.name}
                />

                <div className="featured-card-content">
                  <h2 title={cafe.name}>
                    {cafe.name}
                  </h2>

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