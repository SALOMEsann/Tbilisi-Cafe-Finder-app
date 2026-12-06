
import { useEffect, useState } from "react";

function RecommendedCafes({ recommendations: providedRecommendations }) {
  const [fetchedRecommendations, setFetchedRecommendations] = useState([]);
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
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch recommendations");
        }

        const data = await response.json();

        if (!Array.isArray(data.results)) {
          throw new Error("Invalid recommendation data");
        }

        setFetchedRecommendations(data.results);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Could not load recommendations.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchRecommendations();

    return () => controller.abort();
  }, [providedRecommendations]);

  const recommendations =
    providedRecommendations ?? fetchedRecommendations;

  if (loading && providedRecommendations === undefined) {
    return <p>Loading recommendations...</p>;
  }

  if (error && providedRecommendations === undefined) {
    return <p>{error}</p>;
  }

  if (recommendations.length === 0) {
    return <p>No cafés match your selected preferences.</p>;
  }

  const sortedRecommendations = [...recommendations].sort(
    (a, b) =>
      (b.match_percentage ?? -1) - (a.match_percentage ?? -1)
  );

  return (
    <section>
      <h2>Recommended Cafés</h2>

      {sortedRecommendations.map((cafe, index) => (
        <article key={cafe.cafe_id ?? `${cafe.name}-${index}`}>
          <h3>{cafe.name}</h3>

          {cafe.match_percentage !== null &&
          cafe.match_percentage !== undefined ? (
            <p>{cafe.match_percentage}% match</p>
          ) : (
            <p>No personalized score available</p>
          )}

          {cafe.explanations?.length > 0 && (
            <ul>
              {cafe.explanations.map((explanation, i) => (
                <li key={i}>{explanation}</li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </section>
  );
}

export default RecommendedCafes;
