import { useTranslation } from "react-i18next";

function Login() {
  const { t } = useTranslation();

  return (
    <div>
      <main className="page-content">
        <h2>{t("login.title")}</h2>
        <p>{t("login.description")}</p>
      </main>
    </div>
  );
}

export default Login;
