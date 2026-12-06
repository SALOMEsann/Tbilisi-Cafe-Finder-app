import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isLoggedIn = Boolean(
    localStorage.getItem("authToken")
  );

  const navLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  function handleLogout() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <img src="/tcf-logo.png" alt="TCF logo" />
        <span>TCF</span>
      </Link>

      <ul>
        <li>
          <NavLink to="/cafe" className={navLinkClass}>
            Browse Cafés
          </NavLink>
        </li>

        <li>
          <NavLink to="/map" className={navLinkClass}>
            Map
          </NavLink>
        </li>

        {!isLoggedIn && (
          <>
            <li>
              <NavLink to="/login" className={navLinkClass}>
                Log in
              </NavLink>
            </li>

            <li>
              <NavLink to="/register" className={navLinkClass}>
                Sign up
              </NavLink>
            </li>
          </>
        )}

        {isLoggedIn && (
          <>
            <li>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
            </li>

            <li>
              <button
                type="button"
                className="nav-link nav-logout-button"
                onClick={handleLogout}
              >
                Log out
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;