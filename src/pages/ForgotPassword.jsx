import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { requestPasswordReset } from "../services/authService";

function ForgotPassword() {
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const data = await requestPasswordReset(email);
      setMessage(data.detail);
      setEmail("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="forgot-password-page">
      <form className="forgot-password-form" onSubmit={handleSubmit}>
        <h1>
          {t("forgotPassword.title", "Forgot password")}
        </h1>

        <p>
          {t(
            "forgotPassword.description",
            "Enter your email address and we will send you a password reset link."
          )}
        </p>

        <input
          type="email"
          placeholder={t(
            "login.emailPlaceholder",
            "Enter email address"
          )}
          value={email}
          onChange={(event) =>
            setEmail(event.target.value)
          }
          required
        />

        {message && (
          <p role="status">{message}</p>
        )}

        {error && (
          <p role="alert">{error}</p>
        )}

        <button type="submit">
          {t(
            "forgotPassword.submit",
            "Send reset link"
          )}
        </button>

        <Link to="/login">
          {t(
            "forgotPassword.backToLogin",
            "Back to login"
          )}
        </Link>
      </form>
    </main>
  );
}

export default ForgotPassword;