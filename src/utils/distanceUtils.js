export function filterAndSortByDistance(
  cafes,
  maxDistanceKm = null,
  sortOrder = "none"
) {
  if (!Array.isArray(cafes)) {
    return [];
  }

  let results = [...cafes];

  // Apply distance filtering when a radius is selected.
  if (maxDistanceKm !== null) {
    results = results.filter((cafe) => {
      const distance = cafe.distance_km;

      return (
        typeof distance === "number" &&
        Number.isFinite(distance) &&
        distance >= 0 &&
        distance <= maxDistanceKm
      );
    });
  }

  // Sort cafés by distance if requested.
  if (sortOrder === "nearest") {
    results.sort((a, b) => {
      const distanceA =
        Number.isFinite(a.distance_km)
          ? a.distance_km
          : Infinity;

      const distanceB =
        Number.isFinite(b.distance_km)
          ? b.distance_km
          : Infinity;

      return distanceA - distanceB;
    });
  }

  if (sortOrder === "farthest") {
    results.sort((a, b) => {
      const distanceA =
        Number.isFinite(a.distance_km)
          ? a.distance_km
          : -Infinity;

      const distanceB =
        Number.isFinite(b.distance_km)
          ? b.distance_km
          : -Infinity;

      return distanceB - distanceA;
    });
  }

  return results;
}