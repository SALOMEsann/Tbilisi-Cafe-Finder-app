
from unittest.mock import patch, MagicMock

from django.test import SimpleTestCase
from rest_framework.test import APIRequestFactory

from cafes.views import AMENITY_NAMES, cafe_list, neighborhood_list


class AmenityConfigurationTests(SimpleTestCase):

    def test_all_five_amenities_are_supported(self):
        self.assertEqual(len(AMENITY_NAMES), 5)

    def test_amenity_identifiers(self):
        self.assertEqual(
            set(AMENITY_NAMES.keys()),
            {
                "wifi",
                "quiet",
                "laptop_friendly",
                "outdoor_seating",
                "pet_friendly",
            },
        )


class NeighborhoodListTests(SimpleTestCase):

    @patch("cafes.views.Cafes.objects")
    def test_neighborhood_list_returns_distinct_names(self, mock_objects):
        neighborhoods = ["Saburtalo", "Vake", "Vera"]

        queryset = mock_objects.filter.return_value
        queryset.exclude.return_value = queryset
        queryset.order_by.return_value = queryset
        queryset.values_list.return_value = queryset
        queryset.distinct.return_value = neighborhoods

        request = APIRequestFactory().get("/api/cafes/neighborhoods/")
        response = neighborhood_list(request)

        self.assertEqual(
            response.data["neighborhoods"],
            neighborhoods,
        )

    @patch("cafes.views.Cafes.objects")
    def test_neighborhood_list_returns_empty_list(self, mock_objects):
        queryset = mock_objects.filter.return_value
        queryset.exclude.return_value = queryset
        queryset.order_by.return_value = queryset
        queryset.values_list.return_value = queryset
        queryset.distinct.return_value = []

        request = APIRequestFactory().get("/api/cafes/neighborhoods/")
        response = neighborhood_list(request)

        self.assertEqual(
            response.data["neighborhoods"],
            [],
        )


class PriceFilterTests(SimpleTestCase):

    def setUp(self):
        self.factory = APIRequestFactory()

    def create_mock_queryset(self, mock_filter, mock_serializer):
        queryset = MagicMock()
        queryset.filter.return_value = queryset
        queryset.order_by.return_value = queryset
        queryset.count.return_value = 0

        mock_filter.return_value = queryset
        mock_serializer.return_value.data = []

        return queryset

    def test_invalid_price_returns_400(self):
        for value in ["0", "4", "abc", "", "2.5"]:
            with self.subTest(value=value):
                request = self.factory.get(
                    "/api/cafes/",
                    {"max_price": value},
                )

                with patch("cafes.views.Cafes.objects.filter"):
                    response = cafe_list(request)

                self.assertEqual(response.status_code, 400)
                self.assertEqual(
                    response.data["error"],
                    "max_price must be 1, 2, or 3.",
                )

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_valid_price_levels(self, mock_filter, mock_serializer):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        for level in [1, 2, 3]:
            with self.subTest(level=level):
                queryset.reset_mock()

                request = self.factory.get(
                    "/api/cafes/",
                    {"max_price": str(level)},
                )

                response = cafe_list(request)

                self.assertEqual(response.status_code, 200)
                queryset.filter.assert_any_call(
                    price_level__lte=level
                )

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_no_price_parameter(
        self, mock_filter, mock_serializer
    ):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get("/api/cafes/")
        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        queryset.filter.assert_not_called()

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_price_and_neighborhood_combination(
        self, mock_filter, mock_serializer
    ):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get(
            "/api/cafes/",
            {
                "max_price": "2",
                "neighborhood": "Vake",
            },
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        queryset.filter.assert_any_call(price_level__lte=2)
        queryset.filter.assert_any_call(
            neighborhood__iexact="Vake"
        )


class CafeSearchTests(SimpleTestCase):

    def setUp(self):
        self.factory = APIRequestFactory()

    def create_mock_queryset(self, mock_filter, mock_serializer):
        queryset = MagicMock()
        queryset.filter.return_value = queryset
        queryset.order_by.return_value = queryset
        queryset.count.return_value = 0

        mock_filter.return_value = queryset
        mock_serializer.return_value.data = []

        return queryset

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_partial_name_search(
        self, mock_filter, mock_serializer
    ):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get(
            "/api/cafes/",
            {"search": "garden"},
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        queryset.filter.assert_any_call(
            name__icontains="garden"
        )

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_case_insensitive_search(
        self, mock_filter, mock_serializer
    ):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get(
            "/api/cafes/",
            {"search": "GARDEN"},
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        queryset.filter.assert_any_call(
            name__icontains="GARDEN"
        )

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_whitespace_only_search(
        self, mock_filter, mock_serializer
    ):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get(
            "/api/cafes/",
            {"search": "   "},
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        queryset.filter.assert_not_called()

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_search_trims_whitespace(
        self, mock_filter, mock_serializer
    ):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get(
            "/api/cafes/",
            {"search": "  garden  "},
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        queryset.filter.assert_any_call(
            name__icontains="garden"
        )

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_search_with_price_and_neighborhood(
        self, mock_filter, mock_serializer
    ):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get(
            "/api/cafes/",
            {
                "search": "garden",
                "max_price": "2",
                "neighborhood": "Vake",
            },
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)

        queryset.filter.assert_any_call(
            name__icontains="garden"
        )
        queryset.filter.assert_any_call(
            price_level__lte=2
        )
        queryset.filter.assert_any_call(
            neighborhood__iexact="Vake"
        )
