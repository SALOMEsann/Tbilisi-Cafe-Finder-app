import { useTranslation } from "react-i18next";

function CafeDetails() {
  const { t } = useTranslation();

  return (
    <main className="page-content">
      <h2>{t("cafeDetails.title")}</h2>
      <p>{t("cafeDetails.description")}</p>
    </main>
  );
}

export default CafeDetails;