import { useTranslation } from "react-i18next";

export default function CafeSearch({ value, onChange }) {
  const { t } = useTranslation();

  return (
    <div className="cafe-search">
      <label htmlFor="cafe-search-input">
        {t("cafeSearch.label")}
      </label>

      <input
        id="cafe-search-input"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("cafeSearch.placeholder")}
      />
    </div>
  );
}