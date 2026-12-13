import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { registerUser } from "../services/authService";

function Register() {
  const { t } = useTranslation();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const isLoggedIn = Boolean(
    localStorage.getItem("authToken")
  );

  if (isLoggedIn) {
    return (
      <main className="auth-message-page">
        <section className="auth-message-card">
          <h1>
            {t(
              "register.alreadyLoggedIn",
              "You are already logged in"
            )}
          </h1>

          <p>
            {t(
              "register.signedInMessage",
              "You cannot create another account while signed in."
            )}
          </p>

          <Link
            to="/profile"
            className="auth-profile-button"
          >
            {t(
              "register.goToProfile",
              "Go to profile"
            )}
          </Link>
        </section>
      </main>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (password !== repeatPassword) {
      setError(
        t(
          "register.passwordMismatch",
          "Passwords do not match."
        )
      );
      return;
    }

    try {
      await registerUser({
        full_name: fullName,
        email,
        password,
      });

      setSuccess(true);

      setFullName("");
      setEmail("");
      setPassword("");
      setRepeatPassword("");
    } catch (registrationError) {
      setError(
        registrationError.message ||
          t(
            "register.error",
            "Registration failed. Please try again."
          )
      );
    }
  }

  if (success) {
    return (
      <main className="auth-message-page">
        <section className="auth-message-card">
          <h1>
            {t(
              "register.checkEmail",
              "Check your email"
            )}
          </h1>

          <p>
            {t(
              "register.success",
              "Registration successful. Please verify your email before logging in."
            )}
          </p>

          <Link
            to="/login"
            className="auth-profile-button"
          >
            {t(
              "register.goToLogin",
              "Go to login"
            )}
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="signup-page">
      <form
        className="signup-form"
        onSubmit={handleSubmit}
      >
        <h1>
          {t("register.title", "Sign up")}
        </h1>

        <input
          type="text"
          placeholder={t(
            "register.fullNamePlaceholder",
            "Enter full name"
          )}
          value={fullName}
          onChange={(event) =>
            setFullName(event.target.value)
          }
          required
        />

        <input
          type="email"
          placeholder={t(
            "register.emailPlaceholder",
            "Enter email"
          )}
          value={email}
          onChange={(event) =>
            setEmail(event.target.value)
          }
          required
        />

        <input
          type="password"
          placeholder={t(
            "register.passwordPlaceholder",
            "Enter your password"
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
            "register.repeatPasswordPlaceholder",
            "Repeat password"
          )}
          value={repeatPassword}
          onChange={(event) =>
            setRepeatPassword(event.target.value)
          }
          required
        />

        {error && (
          <p role="alert">{error}</p>
        )}

        <div className="signup-actions">
          <Link
            to="/login"
            className="login-button-outline"
          >
            {t(
              "register.login",
              "Log in"
            )}
          </Link>

          <button
            type="submit"
            className="signup-button-filled"
          >
            {t(
              "register.submit",
              "Sign up"
            )}
          </button>
        </div>
      </form>
    </main>
  );
}

export default Register;