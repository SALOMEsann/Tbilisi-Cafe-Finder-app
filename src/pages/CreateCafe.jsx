import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import { createCafe } from "../services/cafeService";

import "./CreateCafe.css";

const INITIAL_FORM = {
  name_en: "",
  name_ka: "",
  description_en: "",
  description_ka: "",
  neighborhood_en: "",
  neighborhood_ka: "",
  address_en: "",
  address_ka: "",
  latitude: "",
  longitude: "",
  price_level: "2",
  opening_hours: "",
  image_url: "",
};

function CreateCafe() {
  const { t } = useTranslation();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await createCafe({
        ...formData,
        latitude: Number(formData.latitude),
        longitude: Number(formData.longitude),
        price_level: Number(formData.price_level),
        amenity_ids: [],
      });

      setFormData(INITIAL_FORM);

      setSuccess(
        t(
          "createCafe.success",
          "The café was created successfully."
        )
      );
    } catch (submitError) {
      setError(
        submitError.message ||
          t(
            "createCafe.error",
            "Could not create the café."
          )
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="create-cafe-page">
      <section className="create-cafe-card">
        <Link to="/profile" className="create-cafe-back">
          {t("createCafe.back", "Back to profile")}
        </Link>

        <h1>
          {t("createCafe.title", "Create a café")}
        </h1>

        <p className="create-cafe-description">
          {t(
            "createCafe.description",
            "Add a new café in English and Georgian."
          )}
        </p>

        {error && (
          <p role="alert" className="create-cafe-error">
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="create-cafe-success">
            {success}
          </p>
        )}

        <form
          className="create-cafe-form"
          onSubmit={handleSubmit}
        >
          <div className="create-cafe-language-section">
            <h2>
              {t("createCafe.englishSection", "English information")}
            </h2>

            <label>
              {t("createCafe.nameEnglish", "Café name in English")}
              <input
                name="name_en"
                value={formData.name_en}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              {t(
                "createCafe.descriptionEnglish",
                "Description in English"
              )}
              <textarea
                name="description_en"
                value={formData.description_en}
                onChange={handleChange}
                rows="4"
                required
              />
            </label>

            <label>
              {t(
                "createCafe.neighborhoodEnglish",
                "Neighborhood in English"
              )}
              <input
                name="neighborhood_en"
                value={formData.neighborhood_en}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              {t("createCafe.addressEnglish", "Address in English")}
              <input
                name="address_en"
                value={formData.address_en}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <div className="create-cafe-language-section">
            <h2>
              {t("createCafe.georgianSection", "Georgian information")}
            </h2>

            <label>
              {t("createCafe.nameGeorgian", "Café name in Georgian")}
              <input
                name="name_ka"
                value={formData.name_ka}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              {t(
                "createCafe.descriptionGeorgian",
                "Description in Georgian"
              )}
              <textarea
                name="description_ka"
                value={formData.description_ka}
                onChange={handleChange}
                rows="4"
                required
              />
            </label>

            <label>
              {t(
                "createCafe.neighborhoodGeorgian",
                "Neighborhood in Georgian"
              )}
              <input
                name="neighborhood_ka"
                value={formData.neighborhood_ka}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              {t("createCafe.addressGeorgian", "Address in Georgian")}
              <input
                name="address_ka"
                value={formData.address_ka}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <div className="create-cafe-details-section">
            <h2>
              {t("createCafe.detailsSection", "Café details")}
            </h2>

            <div className="create-cafe-grid">
              <label>
                {t("createCafe.latitude", "Latitude")}
                <input
                  type="number"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  step="any"
                  min="-90"
                  max="90"
                  required
                />
              </label>

              <label>
                {t("createCafe.longitude", "Longitude")}
                <input
                  type="number"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  step="any"
                  min="-180"
                  max="180"
                  required
                />
              </label>

              <label>
                {t("createCafe.priceLevel", "Price level")}
                <select
                  name="price_level"
                  value={formData.price_level}
                  onChange={handleChange}
                  required
                >
                  <option value="1">$ - Affordable</option>
                  <option value="2">$$ - Moderate</option>
                  <option value="3">$$$ - Expensive</option>
                </select>
              </label>

              <label>
                {t("createCafe.openingHours", "Opening hours")}
                <input
                  name="opening_hours"
                  value={formData.opening_hours}
                  onChange={handleChange}
                  placeholder="09:00-22:00"
                />
              </label>
            </div>

            <label>
              {t("createCafe.imageUrl", "Image URL")}
              <input
                type="url"
                name="image_url"
                value={formData.image_url}
                onChange={handleChange}
                placeholder="https://example.com/cafe.jpg"
              />
            </label>
          </div>

          <button
            type="submit"
            className="create-cafe-submit"
            disabled={submitting}
          >
            {submitting
              ? t("createCafe.submitting", "Creating...")
              : t("createCafe.submit", "Create café")}
          </button>
        </form>
      </section>
    </main>
  );
}

export default CreateCafe;