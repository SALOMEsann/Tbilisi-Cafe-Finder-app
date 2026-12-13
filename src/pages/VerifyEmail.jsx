import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { verifyEmail } from "../services/authService";

function VerifyEmail() {
  const { t } = useTranslation();
  const { uidb64, token } = useParams();

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    async function verifyAccount() {
      try {
        await verifyEmail(uidb64, token);

        setIsError(false);
        setMessage(t("verifyEmail.success"));
      } catch (verificationError) {
        setIsError(true);

        const errorMessage =
          verificationError.message;

        if (
          errorMessage ===
          "Email has already been verified."
        ) {
          setMessage(
            t("verifyEmail.alreadyVerified")
          );
        } else if (
          errorMessage ===
          "This verification link has expired."
        ) {
          setMessage(t("verifyEmail.expired"));
        } else {
          setMessage(t("verifyEmail.invalidLink"));
        }
      }
    }

    verifyAccount();
  }, [uidb64, token, t]);

  return (
    <main className="auth-message-page">
      <section className="auth-message-card">
        <h1>
          {isError
            ? t("verifyEmail.failed")
            : t("verifyEmail.title")}
        </h1>

        <p>
          {message || t("verifyEmail.loading")}
        </p>

        <Link
          to="/login"
          className="auth-profile-button"
        >
          {t("verifyEmail.login")}
        </Link>
      </section>
    </main>
  );
}

export default VerifyEmail;