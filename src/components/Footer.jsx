import { Link } from "react-router";
import { useTranslation } from "react-i18next";

function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-about">
          <Link to="/" className="footer-brand">
            <img src="/tcf-logo.png" alt="TCF logo" />
            <span>TCF</span>
          </Link>

          <Link to="/about-us" className="footer-about-link">
            <p>{t("footer.about")}</p>
          </Link>

          <Link to="/terms" className="footer-about-link">
  {t("footer.terms")}
</Link>
        </div>

        <div className="footer-contact">
          <h2>{t("footer.contact")}</h2>

          <p>
            <img
              src="/icons/phone.icon.png"
              alt=""
              className="footer-contact-icon"
            />
            {t("footer.phone")}
          </p>

          <p>
            <img
              src="/icons/email.icon.png"
              alt=""
              className="footer-contact-icon"
            />
            {t("footer.email")}
          </p>
        </div>
      </div>

      <p className="copyright">
        {t("footer.copyright")}
      </p>
    </footer>
  );
}

export default Footer;