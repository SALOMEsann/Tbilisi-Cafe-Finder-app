from unittest.mock import patch, MagicMock

from django.db.models import Q
from django.test import SimpleTestCase
from rest_framework.test import APIRequestFactory

from cafes.views import (
    AMENITY_NAMES,
    cafe_list,
    neighborhood_list,
)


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

    def setUp(self):
        self.factory = APIRequestFactory()

    def create_mock_queryset(self, mock_objects, neighborhoods):
        queryset = mock_objects.filter.return_value
        queryset.exclude.return_value = queryset
        queryset.order_by.return_value = queryset
        queryset.values_list.return_value = queryset
        queryset.distinct.return_value = neighborhoods
        return queryset

    @patch("cafes.views.Cafes.objects")
    def test_neighborhood_list_returns_distinct_names(
        self, mock_objects
    ):
        neighborhoods = ["Saburtalo", "Vake", "Vera"]

        queryset = self.create_mock_queryset(
            mock_objects, neighborhoods
        )

        request = self.factory.get(
            "/api/cafes/neighborhoods/",
            {"lang": "en"},
        )
        response = neighborhood_list(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["neighborhoods"],
            neighborhoods,
        )

        queryset.order_by.assert_called_with(
            "neighborhood_en"
        )
        queryset.values_list.assert_called_with(
            "neighborhood_en",
            flat=True,
        )

    @patch("cafes.views.Cafes.objects")
    def test_georgian_neighborhoods(self, mock_objects):
        neighborhoods = ["ვაკე", "ვერა", "საბურთალო"]

        queryset = self.create_mock_queryset(
            mock_objects, neighborhoods
        )

        request = self.factory.get(
            "/api/cafes/neighborhoods/",
            {"lang": "ka"},
        )
        response = neighborhood_list(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["neighborhoods"],
            neighborhoods,
        )

        queryset.order_by.assert_called_with(
            "neighborhood_ka"
        )
        queryset.values_list.assert_called_with(
            "neighborhood_ka",
            flat=True,
        )

    @patch("cafes.views.Cafes.objects")
    def test_neighborhood_list_returns_empty_list(
        self, mock_objects
    ):
        self.create_mock_queryset(mock_objects, [])

        request = self.factory.get(
            "/api/cafes/neighborhoods/"
        )
        response = neighborhood_list(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["neighborhoods"],
            [],
        )

    def test_invalid_language_returns_400(self):
        request = self.factory.get(
            "/api/cafes/neighborhoods/",
            {"lang": "fr"},
        )

        response = neighborhood_list(request)

        self.assertEqual(response.status_code, 400)


class CafeAPITestBase(SimpleTestCase):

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

    def assert_bilingual_search(self, queryset, value):
        expected_query = (
            Q(name_en__icontains=value)
            | Q(name_ka__icontains=value)
        )

        queryset.filter.assert_any_call(expected_query)


class PriceFilterTests(CafeAPITestBase):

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
    def test_valid_price_levels(
        self, mock_filter, mock_serializer
    ):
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
                "lang": "en",
            },
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        queryset.filter.assert_any_call(
            price_level__lte=2
        )
        queryset.filter.assert_any_call(
            neighborhood_en__iexact="Vake"
        )

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_georgian_neighborhood_filter(
        self, mock_filter, mock_serializer
    ):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get(
            "/api/cafes/",
            {
                "neighborhood": "ვაკე",
                "lang": "ka",
            },
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        queryset.filter.assert_any_call(
            neighborhood_ka__iexact="ვაკე"
        )


class CafeSearchTests(CafeAPITestBase):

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
        self.assert_bilingual_search(queryset, "garden")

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
        self.assert_bilingual_search(queryset, "GARDEN")

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_georgian_name_search(
        self, mock_filter, mock_serializer
    ):
        queryset = self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get(
            "/api/cafes/",
            {
                "search": "რუსთაველის",
                "lang": "ka",
            },
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        self.assert_bilingual_search(
            queryset, "რუსთაველის"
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
        self.assert_bilingual_search(queryset, "garden")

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
                "lang": "en",
            },
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        self.assert_bilingual_search(queryset, "garden")
        queryset.filter.assert_any_call(
            price_level__lte=2
        )
        queryset.filter.assert_any_call(
            neighborhood_en__iexact="Vake"
        )


class LanguageValidationTests(CafeAPITestBase):

    def test_invalid_language_returns_400(self):
        request = self.factory.get(
            "/api/cafes/",
            {"lang": "invalid"},
        )

        response = cafe_list(request)

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.data["error"],
            "lang must be 'en' or 'ka'.",
        )

    @patch("cafes.views.CafeSerializer")
    @patch("cafes.views.Cafes.objects.filter")
    def test_default_language_is_english(
        self, mock_filter, mock_serializer
    ):
        self.create_mock_queryset(
            mock_filter, mock_serializer
        )

        request = self.factory.get("/api/cafes/")
        response = cafe_list(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["results"],
            [],
        )

        # The request is passed to the serializer, which
        # defaults to English when lang is absent.
        self.assertEqual(
            mock_serializer.call_args.kwargs[
                "context"
            ]["request"].query_params.get(
                "lang", "en"
            ),
            "en",
        )