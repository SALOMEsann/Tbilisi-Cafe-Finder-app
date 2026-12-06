import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { registerUser } from "../services/authService";

function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState("");


  const isLoggedIn = Boolean(localStorage.getItem("authToken"));

if (isLoggedIn) {
  return (
    <main className="auth-message-page">
      <section className="auth-message-card">
        <h1>You are already logged in</h1>
        <p>You cannot create another account while signed in.</p>

        <Link to="/profile" className="auth-profile-button">
          Go to profile
        </Link>
      </section>
    </main>
  );
}

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password !== repeatPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const data = await registerUser({
        full_name: fullName,
        email,
        password,
      });

      localStorage.setItem("authToken", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/profile");

    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <main className="signup-page">
      <form className="signup-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter full name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />

        <input
          type="password"
          placeholder="Repeat password"
          value={repeatPassword}
          onChange={(event) => setRepeatPassword(event.target.value)}
          required
        />

        {error && <p role="alert">{error}</p>}

        <div className="signup-actions">
          <Link to="/login" className="login-button-outline">
            Log in
          </Link>

          <button type="submit" className="signup-button-filled">
            Sign up
          </button>
        </div>
      </form>
    </main>
  );
}

export default Register;