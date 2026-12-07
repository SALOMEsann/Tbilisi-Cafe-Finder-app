import { useTranslation } from "react-i18next";

export default function PriceFilter({
  selectedMaxPrice,
  onChange,
}) {
  const { t } = useTranslation();

  return (
    <div className="price-filter">
      <label htmlFor="max-price-select">
        {t("priceFilter.label")}
      </label>

      <select
        id="max-price-select"
        value={selectedMaxPrice}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">
          {t("priceFilter.all")}
        </option>
        <option value="1">
          {t("priceFilter.level1")}
        </option>
        <option value="2">
          {t("priceFilter.level2")}
        </option>
        <option value="3">
          {t("priceFilter.level3")}
        </option>
      </select>
    </div>
  );
}