from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Cafes, Amenities, CafeAmenities
from .serializers import CafeSerializer


AMENITY_NAMES = {
    "wifi": "Wi-Fi",
    "quiet": "Quiet Atmosphere",
    "laptop_friendly": "Laptop Friendly",
    "outdoor_seating": "Outdoor Seating",
    "pet_friendly": "Pet Friendly",
}


@api_view(["GET"])
def cafe_list(request):
    cafes = Cafes.objects.filter(is_active=True)

    # Search cafés by name
    search_query = request.query_params.get("search", "").strip()

    if search_query:
        cafes = cafes.filter(
            name__icontains=search_query
        )

    # Filter by maximum price level
    max_price_param = request.query_params.get("max_price")

    if max_price_param is not None:
        if max_price_param not in ("1", "2", "3"):
            return Response(
                {"error": "max_price must be 1, 2, or 3."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cafes = cafes.filter(
            price_level__lte=int(max_price_param)
        )

    selected_neighborhood = request.query_params.get(
    "neighborhood", ""
    ).strip()

    if selected_neighborhood:
        cafes = cafes.filter(
            neighborhood__iexact=selected_neighborhood
    )

    amenities_param = request.query_params.get("amenities", "")

    if amenities_param:
        selected_amenities = [
            amenity.strip().lower()
            for amenity in amenities_param.split(",")
        ]

        if any(not amenity for amenity in selected_amenities):
            return Response(
                {"error": "Amenity values cannot be empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        invalid_amenities = [
            amenity
            for amenity in selected_amenities
            if amenity not in AMENITY_NAMES
        ]

        if invalid_amenities:
            return Response(
                {
                    "error": "Unsupported amenities.",
                    "invalid_amenities": invalid_amenities,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        for amenity in set(selected_amenities):
            matching_cafe_ids = CafeAmenities.objects.filter(
                amenity__name=AMENITY_NAMES[amenity]
            ).values("cafe_id")

            cafes = cafes.filter(
                cafe_id__in=matching_cafe_ids
            )

    cafes = cafes.order_by("cafe_id")

    serializer = CafeSerializer(cafes, many=True)

    return Response({
        "count": cafes.count(),
        "results": serializer.data,
    })

@api_view(["GET"])
def neighborhood_list(request):
    neighborhoods = (
        Cafes.objects.filter(is_active=True)
        .exclude(neighborhood__isnull=True)
        .exclude(neighborhood__exact="")
        .order_by("neighborhood")
        .values_list("neighborhood", flat=True)
        .distinct()
    )

    return Response({
        "neighborhoods": list(neighborhoods)
    })