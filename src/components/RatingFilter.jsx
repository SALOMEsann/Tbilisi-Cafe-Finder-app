import { useTranslation } from "react-i18next";

export default function RatingFilter({
  minRating = "",
  onChange,
}) {
  const { t } = useTranslation();

  return (
    <div className="rating-filter">
      <label htmlFor="minimum-rating">
        {t("map.minimumRating")}
      </label>

      <select
        id="minimum-rating"
        value={minRating}
        onChange={(event) =>
          onChange(event.target.value)
        }
      >
        <option value="">
          {t("map.anyRating")}
        </option>
        <option value="3">3+ ★</option>
        <option value="3.5">3.5+ ★</option>
        <option value="4">4+ ★</option>
        <option value="4.5">4.5+ ★</option>
        <option value="5">5 ★</option>
      </select>
    </div>
  );
}
