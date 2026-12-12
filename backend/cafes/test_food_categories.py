
from types import SimpleNamespace
from unittest.mock import patch

from django.test import SimpleTestCase
from rest_framework.exceptions import ValidationError
from rest_framework.test import APIClient

from .serializers import CafeCreateSerializer


class FoodCategoryTests(SimpleTestCase):

    def setUp(self):
        self.client = APIClient()

    @patch("cafes.food_categories_views.FoodCategories.objects.all")
    def test_english_categories(self, mock_all):
        mock_all.return_value.order_by.return_value = [
            SimpleNamespace(
                category_id=1,
                name_en="Georgian",
                name_ka="ქართული",
            )
        ]

        response = self.client.get(
            "/api/cafes/food-categories/?lang=en"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["results"][0]["name"],
            "Georgian",
        )

    @patch("cafes.food_categories_views.FoodCategories.objects.all")
    def test_georgian_categories(self, mock_all):
        mock_all.return_value.order_by.return_value = [
            SimpleNamespace(
                category_id=1,
                name_en="Georgian",
                name_ka="ქართული",
            )
        ]

        response = self.client.get(
            "/api/cafes/food-categories/?lang=ka"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["results"][0]["name"],
            "ქართული",
        )

    def test_invalid_language(self):
        response = self.client.get(
            "/api/cafes/food-categories/?lang=fr"
        )

        self.assertEqual(response.status_code, 400)

    @patch("cafes.serializers.FoodCategories.objects.filter")
    def test_valid_category_ids(self, mock_filter):
        mock_filter.return_value.values_list.return_value = [
            1, 4
        ]

        serializer = CafeCreateSerializer()

        self.assertEqual(
            serializer.validate_category_ids([1, 4]),
            [1, 4],
        )

    @patch("cafes.serializers.FoodCategories.objects.filter")
    def test_invalid_category_id(self, mock_filter):
        mock_filter.return_value.values_list.return_value = []

        serializer = CafeCreateSerializer()

        with self.assertRaises(ValidationError):
            serializer.validate_category_ids([999])

    def test_duplicate_category_ids(self):
        serializer = CafeCreateSerializer()

        with self.assertRaises(ValidationError):
            serializer.validate_category_ids([1, 1])



class CafeCategoryCreationTests(SimpleTestCase):

    @patch("django.db.transaction.Atomic.__exit__", return_value=False)
    @patch("django.db.transaction.Atomic.__enter__", return_value=None)
    @patch("cafes.serializers.CafeFoodCategories.objects.create")
    @patch("cafes.serializers.CafeAmenities.objects.create")
    @patch("cafes.serializers.Cafes.objects.create")
    def test_create_cafe_with_categories(
        self,
        mock_cafe_create,
        mock_amenity_create,
        mock_category_create,
        mock_enter,
        mock_exit,
    ):
        mock_cafe_create.return_value = SimpleNamespace(
            cafe_id=21
        )

        serializer = CafeCreateSerializer()

        cafe = serializer.create({
            "name_en": "Test Cafe",
            "name_ka": "Test Cafe",
            "amenity_ids": [1],
            "category_ids": [1, 4],
        })

        self.assertEqual(cafe.cafe_id, 21)

        mock_amenity_create.assert_called_once_with(
            cafe_id=21,
            amenity_id=1,
        )

        self.assertEqual(mock_category_create.call_count, 2)

        mock_category_create.assert_any_call(
            cafe_id=21,
            category_id=1,
        )

        mock_category_create.assert_any_call(
            cafe_id=21,
            category_id=4,
        )
