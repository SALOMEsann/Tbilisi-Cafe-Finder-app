const API_BASE_URL = "http://127.0.0.1:8000/api";

export async function getCafes(selectedAmenities = [], selectedNeighborhood = "", selectedMaxPrice = "", searchQuery = "") {
  const params = new URLSearchParams();

  if (selectedNeighborhood) {
    params.set("neighborhood", selectedNeighborhood);
  }

  if (searchQuery.trim()) {
    params.set("search", searchQuery.trim());
  }

  if (selectedAmenities.length > 0) {
    params.set("amenities", selectedAmenities.join(","));
  }

  if (selectedMaxPrice !== "") {
    params.set("max_price", selectedMaxPrice);
  }

  const queryString = params.toString();

  const url = `${API_BASE_URL}/cafes/${
    queryString ? `?${queryString}` : ""
  }`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to fetch cafés");
  }

  const data = await response.json();

  if (!Array.isArray(data.results)) {
    throw new Error("Invalid café data received");
  }

  return data.results.map((cafe) => ({
    ...cafe,
    id: cafe.cafe_id,
    latitude: Number(cafe.latitude),
    longitude: Number(cafe.longitude),
  }));
}

export async function getCafesForMap(
  selectedAmenities = [],
  selectedNeighborhood = "",
  selectedMaxPrice = "",
  searchQuery = ""
) {
  return getCafes(selectedAmenities, selectedNeighborhood, selectedMaxPrice, searchQuery);
}

export async function getNeighborhoods() {
  const response = await fetch(
    "http://127.0.0.1:8000/api/cafes/neighborhoods/"
  );

  if (!response.ok) {
    throw new Error("Failed to fetch neighborhoods");
  }

  const data = await response.json();

  return data.neighborhoods;
}