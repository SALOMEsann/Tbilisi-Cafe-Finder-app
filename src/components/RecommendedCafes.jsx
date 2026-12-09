import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

function RecommendedCafes({
  recommendations: providedRecommendations,
}) {
  const { t } = useTranslation();

  const [fetchedRecommendations, setFetchedRecommendations] =
    useState([]);

  const [loading, setLoading] = useState(
    providedRecommendations === undefined
  );

  const [error, setError] = useState("");

  useEffect(() => {
    if (providedRecommendations !== undefined) {
      return;
    }

    const controller = new AbortController();

    async function fetchRecommendations() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://127.0.0.1:8000/api/recommendations/",
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            t("recommendations.error")
          );
        }

        const data = await response.json();

        if (!Array.isArray(data.results)) {
          throw new Error(
            t("recommendations.error")
          );
        }

        setFetchedRecommendations(data.results);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            t("recommendations.error")
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchRecommendations();

    return () => controller.abort();
  }, [providedRecommendations, t]);

  const recommendations =
    providedRecommendations ?? fetchedRecommendations;

  if (
    loading &&
    providedRecommendations === undefined
  ) {
    return (
      <p className="recommendations-message">
        {t("recommendations.loading")}
      </p>
    );
  }

  if (
    error &&
    providedRecommendations === undefined
  ) {
    return (
      <p
        className="recommendations-message"
        role="alert"
      >
        {error}
      </p>
    );
  }

  if (recommendations.length === 0) {
    return (
      <p className="recommendations-message">
        {t("recommendations.noResults")}
      </p>
    );
  }

  const sortedRecommendations = [
    ...recommendations,
  ].sort(
    (a, b) =>
      (b.match_percentage ?? -1) -
      (a.match_percentage ?? -1)
  );

  return (
    <section className="recommendations-section">
      <h2>{t("recommendations.title")}</h2>

      <div className="recommendations-grid">
        {sortedRecommendations.map((cafe, index) => (
          <article
            className="recommendation-card"
            key={
              cafe.cafe_id ??
              cafe.id ??
              `${cafe.name}-${index}`
            }
          >
            <h3>{cafe.name}</h3>

            {cafe.match_percentage !== null &&
            cafe.match_percentage !== undefined ? (
              <p className="match-score">
                {t("recommendations.match", {
                  percentage: cafe.match_percentage,
                })}
              </p>
            ) : (
              <p className="match-score">
                {t("recommendations.noScore")}
              </p>
            )}

            {cafe.explanations?.length > 0 && (
              <ul className="recommendation-explanations">
                {cafe.explanations.map(
                  (explanation, explanationIndex) => (
                    <li key={explanationIndex}>
                      {explanation}
                    </li>
                  )
                )}
              </ul>
            )}

            <Link
              to={`/cafe-details/${
                cafe.cafe_id ?? cafe.id
              }`}
              state={{ cafe }}
              className="recommendation-details-button"
            >
              {t("recommendations.details")}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export default RecommendedCafes;