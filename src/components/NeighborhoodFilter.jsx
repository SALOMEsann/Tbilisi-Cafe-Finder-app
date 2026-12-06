import { useTranslation } from "react-i18next";

export default function NeighborhoodFilter({
  neighborhoods,
  selectedNeighborhood,
  onChange,
}) {
  const { t } = useTranslation();

  return (
    <div className="neighborhood-filter">
      <label htmlFor="neighborhood-select">
        {t("neighborhoodFilter.label")}
      </label>

      <select
        id="neighborhood-select"
        value={selectedNeighborhood}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">
          {t("neighborhoodFilter.all")}
        </option>

        {neighborhoods.map((neighborhood) => (
          <option key={neighborhood} value={neighborhood}>
            {t(`neighborhoodNames.${neighborhood}`, {
              defaultValue: neighborhood,
            })}
          </option>
        ))}
      </select>
    </div>
  );
}
