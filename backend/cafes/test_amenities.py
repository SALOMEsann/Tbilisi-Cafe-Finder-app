
from types import SimpleNamespace
from unittest.mock import patch

from django.test import SimpleTestCase
from rest_framework.test import APIClient


class AmenitiesAPITests(SimpleTestCase):
    URL = "/api/cafes/amenities/"

    def setUp(self):
        self.client = APIClient()

    @patch("cafes.amenities_views.Amenities.objects.all")
    def test_english_amenities(self, mock_all):
        mock_all.return_value.order_by.return_value = [
            SimpleNamespace(
                amenity_id=1,
                name_en="Wi-Fi",
                name_ka="Wi-Fi",
            ),
            SimpleNamespace(
                amenity_id=2,
                name_en="Quiet Atmosphere",
                name_ka="მშვიდი გარემო",
            ),
        ]

        response = self.client.get(
            self.URL,
            {"lang": "en"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 2)
        self.assertEqual(
            response.data["results"][1]["name"],
            "Quiet Atmosphere",
        )

    @patch("cafes.amenities_views.Amenities.objects.all")
    def test_georgian_amenities(self, mock_all):
        mock_all.return_value.order_by.return_value = [
            SimpleNamespace(
                amenity_id=2,
                name_en="Quiet Atmosphere",
                name_ka="მშვიდი გარემო",
            )
        ]

        response = self.client.get(
            self.URL,
            {"lang": "ka"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["results"][0]["name"],
            "მშვიდი გარემო",
        )

    def test_invalid_language_returns_400(self):
        response = self.client.get(
            self.URL,
            {"lang": "fr"},
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.data["error"],
            "lang must be 'en' or 'ka'.",
        )

    @patch("cafes.amenities_views.Amenities.objects.all")
    def test_empty_amenities(self, mock_all):
        mock_all.return_value.order_by.return_value = []

        response = self.client.get(self.URL)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 0)
        self.assertEqual(response.data["results"], [])
