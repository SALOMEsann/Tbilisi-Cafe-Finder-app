
import { Link, NavLink } from "react-router";
import { useTranslation } from "react-i18next";

import LanguageSwitcher from "./LanguageSwitcher";

function Navbar() {
  const { t } = useTranslation();

  const navLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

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

        <li>
          <NavLink to="/profile" className={navLinkClass}>
            {t("nav.profile")}
          </NavLink>
        </li>
      </ul>

      <LanguageSwitcher />
    </nav>
  );
}

export default Navbar;