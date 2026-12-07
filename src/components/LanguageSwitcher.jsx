import { useTranslation } from "react-i18next";

function LanguageSwitcher() {
  const { t, i18n } = useTranslation();

  const currentLanguage = i18n.language.startsWith("ka")
    ? "ka"
    : "en";

  function handleLanguageChange(event) {
    i18n.changeLanguage(event.target.value);
  }

  return (
    <div className="language-switcher">
      <label
        htmlFor="language-select"
        className="language-label"
      >
        {t("language.label")}
      </label>

      <select
        id="language-select"
        className="language-select"
        value={currentLanguage}
        onChange={handleLanguageChange}
        aria-label={t("language.choose")}
      >
        <option value="en">
          {t("language.english")}
        </option>

        <option value="ka">
          {t("language.georgian")}
        </option>
      </select>
    </div>
  );
}

export default LanguageSwitcher;