
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import FoodCategories


@api_view(["GET"])
def food_categories_list(request):
    """Return available food categories in English or Georgian."""

    language = request.query_params.get(
        "lang", "en"
    ).strip().lower()

    if language not in ("en", "ka"):
        return Response(
            {"error": "lang must be 'en' or 'ka'."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    categories = FoodCategories.objects.all().order_by(
        "category_id"
    )

    results = [
        {
            "category_id": category.category_id,
            "name": getattr(category, f"name_{language}"),
        }
        for category in categories
    ]

    return Response(
        {
            "count": len(results),
            "results": results,
        },
        status=status.HTTP_200_OK,
    )
