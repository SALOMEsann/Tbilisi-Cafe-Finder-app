import { useTranslation } from "react-i18next";

function Register() {
  const { t } = useTranslation();

  return (
    <main className="page-content">
      <h2>{t("register.title")}</h2>
      <p>{t("register.description")}</p>
    </main>
  );
}

export default Register;