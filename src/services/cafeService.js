const API_BASE_URL = "http://127.0.0.1:8000/api";

function normalizeLanguage(language) {
  return language === "ka" ? "ka" : "en";
}

export async function getCafes(
  selectedAmenities = [],
  selectedNeighborhood = "",
  selectedMaxPrice = "",
  searchQuery = "",
  language = "en"
) {
  const params = new URLSearchParams();

  params.set("lang", normalizeLanguage(language));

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

  const url = `${API_BASE_URL}/cafes/?${queryString}`;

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
  searchQuery = "",
  language = "en"
) {
  return getCafes(
    selectedAmenities,
    selectedNeighborhood,
    selectedMaxPrice,
    searchQuery,
    language
  );
}

export async function getNeighborhoods(language = "en") {
  const params = new URLSearchParams({
    lang: normalizeLanguage(language),
  });

  const response = await fetch(
    `${API_BASE_URL}/cafes/neighborhoods/?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch neighborhoods");
  }

  const data = await response.json();

  if (!Array.isArray(data.neighborhoods)) {
    throw new Error("Invalid neighborhood data received");
  }

  return data.neighborhoods;
}