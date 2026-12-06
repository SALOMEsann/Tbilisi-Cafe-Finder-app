import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { loginUser } from "../services/authService";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");


  const isLoggedIn = Boolean(localStorage.getItem("authToken"));

if (isLoggedIn) {
  return (
    <main className="auth-message-page">
      <section className="auth-message-card">
        <h1>You are already logged in</h1>
        <p>You are currently signed in to your account.</p>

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

    try {
      const data = await loginUser({ email, password });

      localStorage.setItem("authToken", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/profile");

    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <main className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Enter email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {error && <p role="alert">{error}</p>}

        <button type="submit" className="login-button">
          Log in
        </button>

        <div className="login-options">
          <Link to="/register" className="signup-button">
            Sign up
          </Link>

          <Link to="/forgot-password" className="forgot-password">
            Forgot password?
          </Link>
        </div>
      </form>
    </main>
  );
}

export default Login;