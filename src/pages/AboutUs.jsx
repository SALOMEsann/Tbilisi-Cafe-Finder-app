import { useTranslation } from "react-i18next";

function AboutUs() {
  const { t } = useTranslation();

  return (
    <main className="about-page">
      <section className="about-intro">
        <h1>{t("about.title")}</h1>

        <p>{t("about.intro")}</p>
      </section>

      <section className="about-features">
        <div className="about-card">
          <h2>{t("about.discoverTitle")}</h2>
          <p>{t("about.discoverText")}</p>
        </div>

        <div className="about-card">
          <h2>{t("about.personalizeTitle")}</h2>
          <p>{t("about.personalizeText")}</p>
        </div>

        <div className="about-card">
          <h2>{t("about.saveTitle")}</h2>
          <p>{t("about.saveText")}</p>
        </div>
      </section>

      <section className="about-purpose">
        <h2>{t("about.purposeTitle")}</h2>
        <p>{t("about.purposeText")}</p>
      </section>
    </main>
  );
}

export default AboutUs;