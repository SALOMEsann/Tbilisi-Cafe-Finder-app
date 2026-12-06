
import { useLocation } from "react-router";
import RecommendedCafes from "../components/RecommendedCafes";

function RecommendationPreview() {
  const location = useLocation();

  // Get personalized results from the Preferences page
  const recommendations = location.state?.recommendations;

  return (
    <main className="page-content">
      <RecommendedCafes recommendations={recommendations} />
    </main>
  );
}

export default RecommendationPreview;
