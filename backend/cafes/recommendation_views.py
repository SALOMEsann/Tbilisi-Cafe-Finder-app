
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .recommendation_service import get_cafes_for_recommendations
from .scoring import recommend_cafes


VALID_AMENITIES = {
    "wifi",
    "quiet",
    "laptop_friendly",
    "outdoor_seating",
    "pet_friendly",
}

VALID_SELECTIONS = {
    "required",
    "preferred",
    "no_preference",
}


@api_view(["GET", "POST"])
def recommendation_list(request):

    if request.method == "POST":
        data = request.data

        if not isinstance(data, dict):
            return Response(
                {"error": "Invalid preference data."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # 1. PRICE PREFERENCES
        raw_price = data.get("max_price_level")

        try:
            max_price = (
                int(raw_price)
                if raw_price not in (None, "")
                else None
            )
        except (ValueError, TypeError):
            return Response(
                {"error": "Invalid price level."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if max_price is not None and max_price not in (1, 2, 3):
            return Response(
                {"error": "Unsupported price level."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # 2. AMENITY PREFERENCES
        amenities = data.get("amenities", {})

        if not isinstance(amenities, dict):
            return Response(
                {"error": "Invalid amenities."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if (
            set(amenities) - VALID_AMENITIES
            or any(
                selection not in VALID_SELECTIONS
                for selection in amenities.values()
            )
        ):
            return Response(
                {"error": "Unsupported amenity preferences."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # 3. DISTANCE (NOT CONNECTED YET)
        if data.get("max_distance_km") not in (None, ""):
            return Response(
                {"error": "Distance recommendations are not connected yet."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # 4. FOOD CATEGORY (NOT CONNECTED YET)
        if data.get("preferred_food_category_id") not in (None, ""):
            return Response(
                {"error": "Food category recommendations are not connected yet."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        preferences = {
            "max_price_level": max_price,
            "max_distance_km": None,
            "amenities": amenities,
            "preferred_food_category_id": None,
        }

        # 5. NEIGHBORHOOD FILTER
        neighborhood = data.get("neighborhood", "")

        if not isinstance(neighborhood, str):
            return Response(
                {"error": "Invalid neighborhood."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        neighborhood = neighborhood.strip()

    else:
        # Default preferences for GET preview
        preferences = {
            "max_price_level": 2,
            "max_distance_km": None,
            "amenities": {
                "wifi": "required",
                "quiet": "preferred",
            },
            "preferred_food_category_id": None,
        }

        neighborhood = ""

    # 6. RETRIEVE CAFES FROM POSTGRESQL
    cafes = get_cafes_for_recommendations()

    # 7. FILTER BY NEIGHBORHOOD
    if neighborhood:
        cafes = [
            cafe for cafe in cafes
            if (cafe.get("neighborhood") or "").casefold()
            == neighborhood.casefold()
        ]

    # 8. SCORE AND RANK CAFES
    recommendations = recommend_cafes(
        preferences,
        cafes
    )

    # 9. RETURN RESULTS
    return Response({
        "count": len(recommendations),
        "results": recommendations,
    })
