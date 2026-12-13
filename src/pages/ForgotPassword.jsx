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
      await requestPasswordReset(email);

      setMessage(
        t(
          "forgotPassword.success",
          "If an active account exists with this email, a password reset link has been sent."
        )
      );

      setEmail("");
    } catch (requestError) {
      setError(
        requestError.message ||
          t(
            "forgotPassword.error",
            "Something went wrong. Please try again."
          )
      );
    }
  }

  return (
    <main className="forgot-password-page">
      <form
        className="forgot-password-form"
        onSubmit={handleSubmit}
      >
        <h1>
          {t(
            "forgotPassword.title",
            "Forgot password"
          )}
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
            "forgotPassword.emailPlaceholder",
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