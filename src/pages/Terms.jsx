import { useTranslation } from "react-i18next";

function Terms() {
  const { t } = useTranslation();

  const sections = [
  ["useTitle", "useText"],
  ["accountsTitle", "accountsText"],
  ["dataTitle", "dataText"],
  ["accuracyTitle", "accuracyText"],
  ["contactTitle", "contactText"],
  ["changesTitle", "changesText"],
];

  return (
    <main className="terms-page">
      <h1>{t("terms.title")}</h1>
      <p className="terms-updated">
        {t("terms.lastUpdated")}
      </p>

      <div className="terms-grid">
        {sections.map(([title, text]) => (
          <section className="terms-card" key={title}>
            <h2>{t(`terms.${title}`)}</h2>
            <p>{t(`terms.${text}`)}</p>
          </section>
        ))}
      </div>
    </main>
  );
}

export default Terms;