import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router";
import { useTranslation } from "react-i18next";
import { confirmPasswordReset } from "../services/authService";

function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { uidb64, token } = useParams();

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] =
    useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    try {
      await confirmPasswordReset(
        uidb64,
        token,
        password,
        passwordConfirmation
      );

      setMessage(
        t(
          "resetPassword.success",
          "Your password has been reset successfully."
        )
      );

      setPassword("");
      setPasswordConfirmation("");

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (resetError) {
      setError(
        resetError.message ||
          t(
            "resetPassword.error",
            "Could not reset your password. Please try again."
          )
      );
    }
  }

  return (
    <main className="reset-password-page">
      <form
        className="reset-password-form"
        onSubmit={handleSubmit}
      >
        <h1>
          {t(
            "resetPassword.title",
            "Reset password"
          )}
        </h1>

        <input
          type="password"
          placeholder={t(
            "resetPassword.passwordPlaceholder",
            "Enter new password"
          )}
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          minLength={8}
          required
        />

        <input
          type="password"
          placeholder={t(
            "resetPassword.confirmationPlaceholder",
            "Repeat new password"
          )}
          value={passwordConfirmation}
          onChange={(event) =>
            setPasswordConfirmation(
              event.target.value
            )
          }
          minLength={8}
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
            "resetPassword.submit",
            "Reset password"
          )}
        </button>

        <Link to="/login">
          {t(
            "resetPassword.backToLogin",
            "Back to login"
          )}
        </Link>
      </form>
    </main>
  );
}

export default ResetPassword;