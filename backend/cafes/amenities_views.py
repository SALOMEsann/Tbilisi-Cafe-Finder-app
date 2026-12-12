
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Amenities


@api_view(["GET"])
def amenities_list(request):
    language = request.query_params.get("lang", "en")

    if language not in ("en", "ka"):
        return Response(
            {"error": "lang must be 'en' or 'ka'."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    amenities = Amenities.objects.all().order_by("amenity_id")

    results = [
        {
            "amenity_id": amenity.amenity_id,
            "name": getattr(amenity, f"name_{language}"),
        }
        for amenity in amenities
    ]

    return Response(
        {
            "count": len(results),
            "results": results,
        },
        status=status.HTTP_200_OK,
    )
