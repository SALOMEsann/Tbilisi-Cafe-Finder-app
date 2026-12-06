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

          <p>{t("footer.about")}</p>
        </div>

        <div className="footer-contact">
          <h2>{t("footer.contact")}</h2>
          <p>☎ +995 555 555 555</p>
          <p>✉ TbilisiCafeFinder@gmail.com</p>
        </div>
      </div>

      <p className="copyright">
        {t("footer.copyright")}
      </p>
    </footer>
  );
}

export default Footer;