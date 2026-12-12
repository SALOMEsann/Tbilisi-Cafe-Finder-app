import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { verifyEmail } from "../services/authService";

function VerifyEmail() {
  const { t } = useTranslation();
  const { uidb64, token } = useParams();

  const [message, setMessage] = useState(
    t("verifyEmail.loading", "Verifying your email...")
  );
  const [error, setError] = useState(false);

  useEffect(() => {
    async function verify() {
      try {
        const data = await verifyEmail(uidb64, token);
        setMessage(data.detail);
      } catch (verificationError) {
        setError(true);
        setMessage(verificationError.message);
      }
    }

    verify();
  }, [uidb64, token]);

  return (
    <main className="auth-message-page">
      <section className="auth-message-card">
        <h1>
          {error
            ? t("verifyEmail.failed", "Verification failed")
            : t("verifyEmail.title", "Email verification")}
        </h1>

        <p>{message}</p>

        <Link
          to="/login"
          className="auth-profile-button"
        >
          {t("verifyEmail.login", "Go to login")}
        </Link>
      </section>
    </main>
  );
}

export default VerifyEmail;