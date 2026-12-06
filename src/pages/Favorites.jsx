import { useTranslation } from "react-i18next";

function Favorites() {
  const { t } = useTranslation();

  return (
    <main className="page-content">
      <h2>{t("favorites.title")}</h2>
      <p>{t("favorites.description")}</p>
    </main>
  );
}

export default Favorites;