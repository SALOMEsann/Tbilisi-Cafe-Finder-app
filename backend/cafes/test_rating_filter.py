
from unittest.mock import MagicMock, patch

from django.test import SimpleTestCase
from rest_framework.test import APIRequestFactory

from cafes.views import cafe_list


class CafeRatingFilterTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

    def get_cafes(self, min_rating=None):
        params = {"lang": "en"}

        if min_rating is not None:
            params["min_rating"] = min_rating

        request = self.factory.get("/api/cafes/", params)

        queryset = MagicMock()
        queryset.filter.return_value = queryset
        queryset.annotate.return_value = queryset
        queryset.order_by.return_value = queryset
        queryset.count.return_value = 3

        with (
            patch(
                "cafes.views.Cafes.objects.filter",
                return_value=queryset,
            ),
            patch("cafes.views.CafeSerializer") as serializer,
        ):
            serializer.return_value.data = []

            response = cafe_list(request)

        return response, queryset

    def test_no_rating_filter_by_default(self):
        response, queryset = self.get_cafes()

        self.assertEqual(response.status_code, 200)

        self.assertFalse(
            any(
                "average_rating__gte" in call.kwargs
                for call in queryset.filter.call_args_list
            )
        )

    def test_valid_rating_thresholds(self):
        for rating in [
            "1", "1.5", "2", "2.5",
            "3", "3.5", "4", "4.5", "5",
        ]:
            with self.subTest(rating=rating):
                response, queryset = self.get_cafes(
                    rating
                )

                self.assertEqual(response.status_code, 200)

                queryset.filter.assert_any_call(
                    average_rating__gte=float(rating)
                )

    def test_invalid_rating_thresholds(self):
        for rating in [
            "0", "5.5", "3.7",
            "abc", "nan", "inf", "",
        ]:
            with self.subTest(rating=rating):
                response, _ = self.get_cafes(rating)

                self.assertEqual(
                    response.status_code,
                    400,
                )

    def test_rating_annotation_is_applied(self):
        response, queryset = self.get_cafes("4")

        self.assertEqual(response.status_code, 200)
        queryset.annotate.assert_called_once()

        annotations = queryset.annotate.call_args.kwargs

        self.assertIn("average_rating", annotations)
        self.assertIn("review_count", annotations)
