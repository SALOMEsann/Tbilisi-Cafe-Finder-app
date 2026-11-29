
from unittest.mock import patch

from django.test import SimpleTestCase
from rest_framework.test import APIRequestFactory

from cafes.views import AMENITY_NAMES, neighborhood_list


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
