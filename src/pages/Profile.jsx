import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const token = localStorage.getItem("authToken");

      if (!token) {
        setError("Please log in to view your profile.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/auth/me/",
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Profile could not be loaded.");
        }

        const data = await response.json();
        setUser(data);
      } catch {
        setError("Could not load your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleLogout() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/login");
  }

  if (loading) {
    return (
      <main className="profile-page">
        <p>Loading profile...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="profile-page">
        <p role="alert">{error}</p>
      </main>
    );
  }

  const initials = user.full_name
    .split(" ")
    .map((name) => name[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="profile-page">
      <section className="profile-layout">
        <div className="profile-main">
          <div className="profile-left">
            <div className="profile-avatar">{initials}</div>

            <button type="button" className="edit-profile-button">
              Edit profile
            </button>

            <div className="profile-actions">
              <Link to="/preference" className="profile-outline-button">
                My preferences
              </Link>

              <Link to="/favorites" className="profile-outline-button">
                My favorites
              </Link>
            </div>

            <button
              type="button"
              className="profile-logout-button"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>

          <div className="profile-details">
            <h1>{user.full_name}</h1>

            <h2>{user.role}</h2>

            <p className="profile-detail">
              <span className="profile-icon">✉</span>
              {user.email}
            </p>

            <p className="profile-detail">
              <span className="profile-icon">●</span>
              Account: {user.is_active ? "Active" : "Inactive"}
            </p>

            <p className="profile-created">
              Member since{" "}
              {new Date(user.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

       <div className="profile-decoration">
  <img src="/profile-pattern.jpg" alt="" />
</div>
      </section>
    </main>
  );
}

export default Profile;