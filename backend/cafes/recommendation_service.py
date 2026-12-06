
from .models import Cafes, CafeAmenities

# Convert database amenity names into scoring keys
AMENITY_KEYS = {
    "Wi-Fi": "wifi",
    "Quiet Atmosphere": "quiet",
    "Laptop Friendly": "laptop_friendly",
    "Outdoor Seating": "outdoor_seating",
    "Pet Friendly": "pet_friendly",
}


def get_cafes_for_recommendations():
    # Get all active cafes from PostgreSQL
    cafes = list(
        Cafes.objects.filter(is_active=True)
        .order_by("cafe_id")
    )

    # Prepare amenities for each cafe
    amenities_by_cafe = {
        cafe.cafe_id: set()
        for cafe in cafes
    }

    # Retrieve cafe amenities from the database
    relationships = CafeAmenities.objects.filter(
        cafe_id__in=amenities_by_cafe.keys()
    ).values_list("cafe_id", "amenity__name")

    for cafe_id, amenity_name in relationships:
        key = AMENITY_KEYS.get(amenity_name)

        if key:
            amenities_by_cafe[cafe_id].add(key)

    # Convert database records into scoring format
    cafe_data = []

    for cafe in cafes:
        cafe_data.append({
            "cafe_id": cafe.cafe_id,
            "name": cafe.name,
            "price_level": cafe.price_level,
            "distance_km": None,
            "amenities": amenities_by_cafe[cafe.cafe_id],
            "food_category_ids": [],
            "is_active": cafe.is_active,
            "latitude": float(cafe.latitude),
            "longitude": float(cafe.longitude),
            "address": cafe.address,
            "neighborhood": cafe.neighborhood,
            "image_url": cafe.image_url,
        })

    return cafe_data
