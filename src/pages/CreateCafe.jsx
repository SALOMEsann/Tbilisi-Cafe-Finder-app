import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import {
  createCafe,
  getAmenities,
  getFoodCategories,
  uploadCafeImages,
} from "../services/cafeService";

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
  const { t, i18n } = useTranslation();

  const language =
    i18n.resolvedLanguage === "ka" ? "ka" : "en";

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [amenities, setAmenities] = useState([]);
  const [foodCategories, setFoodCategories] = useState([]);

  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [createdCafeId, setCreatedCafeId] = useState(null);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOptions() {
      setOptionsLoading(true);
      setOptionsError("");

      try {
        const [amenitiesData, categoriesData] =
          await Promise.all([
            getAmenities(language),
            getFoodCategories(language),
          ]);

        if (active) {
          setAmenities(amenitiesData);
          setFoodCategories(categoriesData);
        }
      } catch (error) {
        if (active) {
          setOptionsError(error.message);
        }
      } finally {
        if (active) {
          setOptionsLoading(false);
        }
      }
    }

    loadOptions();

    return () => {
      active = false;
    };
  }, [language]);


  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function toggleAmenity(amenityId) {
    setSelectedAmenities((previous) =>
      previous.includes(amenityId)
        ? previous.filter((id) => id !== amenityId)
        : [...previous, amenityId]
    );
  }

  function toggleCategory(categoryId) {
    setSelectedCategories((previous) =>
      previous.includes(categoryId)
        ? previous.filter((id) => id !== categoryId)
        : [...previous, categoryId]
    );
  }


  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");
    setUploadError("");

    let cafeId = createdCafeId;

    try {
      // Create the cafe only if it has not already been created.
      if (!cafeId) {
        const createdCafe = await createCafe({
          ...formData,
          latitude: Number(formData.latitude),
          longitude: Number(formData.longitude),
          price_level: Number(formData.price_level),
          image_url: formData.image_url.trim()
            ? [formData.image_url.trim()]
            : [],
          amenity_ids: selectedAmenities,
          category_ids: selectedCategories,
        });

        cafeId = createdCafe.cafe_id;

        if (!cafeId) {
          throw new Error(
            "The cafe response did not include a cafe ID. Check whether the cafe was created before retrying."
          );
        }

        setCreatedCafeId(cafeId);
      }

      // Upload selected images to the existing cafe.
      if (selectedFiles.length > 0) {
        try {
          await uploadCafeImages(cafeId, selectedFiles);
        } catch (imageError) {
          setUploadError(
            `Cafe #${cafeId} was created, but the images could not be uploaded: ${imageError.message}. You can retry without creating another cafe.`
          );
          return;
        }
      }

      // Reset the form only after all operations succeed.
      setFormData(INITIAL_FORM);
      setSelectedAmenities([]);
      setSelectedCategories([]);
      setSelectedFiles([]);
      setCreatedCafeId(null);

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

            <label>
              {t("createCafe.uploadImages", "Upload café photos")}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  setSelectedFiles(Array.from(event.target.files || []));
                  setUploadError("");
                }}
                disabled={submitting}
              />
            </label>

            {selectedFiles.length > 0 && (
              <p>
                {selectedFiles.length} photo(s) selected
              </p>
            )}

            {uploadError && (
              <p role="alert" className="create-cafe-error">
                {uploadError}
              </p>
            )}
          </div>

          <div className="create-cafe-details-section">
            <h2>{t("createCafe.amenities", "Amenities")}</h2>

            {optionsLoading && (
              <p>{t("createCafe.loadingOptions", "Loading options...")}</p>
            )}

            {optionsError && (
              <p role="alert" className="create-cafe-error">
                {optionsError}
              </p>
            )}

            {!optionsLoading && !optionsError && (
              <div className="create-cafe-grid">
                {amenities.map((amenity) => (
                  <label key={amenity.amenity_id}>
                    <input
                      type="checkbox"
                      checked={selectedAmenities.includes(
                        amenity.amenity_id
                      )}
                      onChange={() =>
                        toggleAmenity(amenity.amenity_id)
                      }
                    />
                    {amenity.name}
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="create-cafe-details-section">
            <h2>
              {t("createCafe.foodCategories", "Food Categories")}
            </h2>

            {!optionsLoading && !optionsError && (
              <div className="create-cafe-grid">
                {foodCategories.map((category) => (
                  <label key={category.category_id}>
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(
                        category.category_id
                      )}
                      onChange={() =>
                        toggleCategory(category.category_id)
                      }
                    />
                    {category.name}
                  </label>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="create-cafe-submit"
            disabled={submitting || optionsLoading || Boolean(optionsError)}
          >

            {submitting
              ? t("createCafe.submitting", "Saving...")
              : createdCafeId
                ? t("createCafe.retryUpload", "Retry photo upload")
                : t("createCafe.submit", "Create café")}

          </button>
        </form>
      </section>
    </main>
  );
}

export default CreateCafe;