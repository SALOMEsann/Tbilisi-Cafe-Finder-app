import { Link } from "react-router";
import { useTranslation } from "react-i18next";

function Home() {
  const { t } = useTranslation();

  return (
    <main className="home-page">
      <section className="hero-section">
        <h1>{t("home.welcome")}</h1>

        <p>{t("home.description")}</p>

        <Link to="/cafe" className="browsing-button">
          {t("home.browseButton")}
        </Link>
        
      </section>
    </main>
  );
}

export default Home;