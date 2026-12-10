from django.db.models import Q

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Cafes, CafeAmenities
from .serializers import CafeSerializer


AMENITY_NAMES = {
    "wifi": "Wi-Fi",
    "quiet": "Quiet Atmosphere",
    "laptop_friendly": "Laptop Friendly",
    "outdoor_seating": "Outdoor Seating",
    "pet_friendly": "Pet Friendly",
}


def get_language(request):
    language = request.query_params.get("lang", "en").strip().lower()

    if language not in ("en", "ka"):
        return None

    return language


@api_view(["GET"])
def cafe_list(request):
    language = get_language(request)

    if language is None:
        return Response(
            {"error": "lang must be 'en' or 'ka'."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    cafes = Cafes.objects.filter(is_active=True)

    # Search cafes by English or Georgian name.
    search_query = request.query_params.get(
        "search", ""
    ).strip()

    if search_query:
        cafes = cafes.filter(
            Q(name_en__icontains=search_query)
            | Q(name_ka__icontains=search_query)
        )

    # Filter by maximum price level.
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

    # Filter by neighborhood in the selected language.
    selected_neighborhood = request.query_params.get(
        "neighborhood", ""
    ).strip()

    if selected_neighborhood:
        neighborhood_field = (
            f"neighborhood_{language}__iexact"
        )

        cafes = cafes.filter(
            **{
                neighborhood_field:
                    selected_neighborhood
            }
        )

    # Filter by selected amenities.
    amenities_param = request.query_params.get(
        "amenities", ""
    )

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
            matching_cafe_ids = (
                CafeAmenities.objects.filter(
                    amenity__name_en=AMENITY_NAMES[amenity]
                ).values("cafe_id")
            )

            cafes = cafes.filter(
                cafe_id__in=matching_cafe_ids
            )

    cafes = cafes.order_by("cafe_id")

    serializer = CafeSerializer(
        cafes,
        many=True,
        context={"request": request},
    )

    return Response({
        "count": cafes.count(),
        "results": serializer.data,
    })


@api_view(["GET"])
def neighborhood_list(request):
    language = get_language(request)

    if language is None:
        return Response(
            {"error": "lang must be 'en' or 'ka'."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    neighborhood_field = f"neighborhood_{language}"

    neighborhoods = (
        Cafes.objects.filter(is_active=True)
        .exclude(
            **{f"{neighborhood_field}__isnull": True}
        )
        .exclude(
            **{f"{neighborhood_field}__exact": ""}
        )
        .order_by(neighborhood_field)
        .values_list(neighborhood_field, flat=True)
        .distinct()
    )

    return Response({
        "neighborhoods": list(neighborhoods)
    })