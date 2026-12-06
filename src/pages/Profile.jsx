import { useTranslation } from "react-i18next";

function Profile() {
  const { t } = useTranslation();

  return (
    <main className="page-content">
      <h2>{t("profile.title")}</h2>
      <p>{t("profile.description")}</p>
    </main>
  );
}

export default Profile;