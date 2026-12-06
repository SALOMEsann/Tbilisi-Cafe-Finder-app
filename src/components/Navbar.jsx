import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";

function Navbar() {
  useLocation();

  const navigate = useNavigate();
  const { t } = useTranslation();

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
            {t("nav.browse")}
          </NavLink>
        </li>

        <li>
          <NavLink to="/map" className={navLinkClass}>
            {t("nav.map")}
          </NavLink>
        </li>

        {!isLoggedIn && (
          <>
            <li>
              <NavLink to="/login" className={navLinkClass}>
                {t("nav.login")}
              </NavLink>
            </li>

            <li>
              <NavLink to="/register" className={navLinkClass}>
                {t("nav.register")}
              </NavLink>
            </li>
          </>
        )}

        {isLoggedIn && (
          <>
            <li>
              <NavLink to="/profile" className={navLinkClass}>
                {t("nav.profile")}
              </NavLink>
            </li>

            <li>
              <button
                type="button"
                className="nav-link nav-logout-button"
                onClick={handleLogout}
              >
                {t("nav.logout", "Log out")}
              </button>
            </li>
          </>
        )}
      </ul>

      <LanguageSwitcher />
    </nav>
  );
}

export default Navbar;