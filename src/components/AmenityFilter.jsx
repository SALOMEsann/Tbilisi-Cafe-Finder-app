import { useTranslation } from "react-i18next";

const AMENITIES = [
  { id: "wifi" },
  { id: "quiet" },
  { id: "laptop_friendly" },
  { id: "outdoor_seating" },
  { id: "pet_friendly" },
];

export default function AmenityFilter({
  selectedAmenities,
  onChange,
  children,
}) {
  const { t } = useTranslation();

  function handleToggle(amenityId) {
    if (selectedAmenities.includes(amenityId)) {
      onChange(
        selectedAmenities.filter(
          (id) => id !== amenityId
        )
      );
    } else {
      onChange([...selectedAmenities, amenityId]);
    }
  }

  return (
    <fieldset className="amenity-filter">
      <legend>{t("amenityFilter.title")}</legend>

      {/* Distance controls appear first */}
      {children}

      {/* Amenity checkboxes appear second */}
      <div className="amenity-options">
        {AMENITIES.map((amenity) => (
          <label key={amenity.id}>
            <input
              type="checkbox"
              checked={selectedAmenities.includes(
                amenity.id
              )}
              onChange={() =>
                handleToggle(amenity.id)
              }
            />

            {t(
              `amenityFilter.options.${amenity.id}`
            )}
          </label>
        ))}
      </div>

      {/* Clear button appears last */}
      <button
        type="button"
        onClick={() => onChange([])}
        disabled={selectedAmenities.length === 0}
      >
        {t("amenityFilter.clear")}
      </button>
    </fieldset>
  );
}