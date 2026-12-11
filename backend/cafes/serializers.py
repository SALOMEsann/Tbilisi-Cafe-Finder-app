from rest_framework import serializers
from .scoring import calculate_distance
from .models import Cafes, CafeAmenities
from django.db import transaction
from django.utils import timezone

from .models import (
    Cafes,
    CafeAmenities,
    Amenities,
)


class CafeSerializer(serializers.ModelSerializer):
    distance_km = serializers.SerializerMethodField()
    name = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    neighborhood = serializers.SerializerMethodField()
    address = serializers.SerializerMethodField()
    amenities = serializers.SerializerMethodField()

    class Meta:
        model = Cafes
        fields = [
            "distance_km",
            "cafe_id",
            "name",
            "description",
            "neighborhood",
            "address",
            "latitude",
            "longitude",
            "price_level",
            "opening_hours",
            "image_url",
            "amenities",
        ]

    def get_language(self):
        request = self.context.get("request")

        if request is None:
            return "en"

        return request.query_params.get("lang", "en")

    def get_name(self, cafe):
        language = self.get_language()
        return getattr(cafe, f"name_{language}")

    def get_description(self, cafe):
        language = self.get_language()
        return getattr(cafe, f"description_{language}")

    def get_neighborhood(self, cafe):
        language = self.get_language()
        return getattr(cafe, f"neighborhood_{language}")

    def get_address(self, cafe):
        language = self.get_language()
        return getattr(cafe, f"address_{language}")

    def get_amenities(self, cafe):
        language = self.get_language()

        relationships = CafeAmenities.objects.filter(
            cafe=cafe
        ).select_related("amenity")

        return [
            getattr(
                relationship.amenity,
                f"name_{language}"
            )
            for relationship in relationships
        ]

    def get_distance_km(self, cafe):
        user_coordinates = self.context.get("user_coordinates")

        if user_coordinates is None:
            return None

        user_latitude, user_longitude = user_coordinates

        distance = calculate_distance(
            user_latitude,
            user_longitude,
            float(cafe.latitude),
            float(cafe.longitude),
        )

        return round(distance, 2)

class CafeCreateSerializer(serializers.ModelSerializer):
    amenity_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        write_only=True,
        default=list,
    )

    class Meta:
        model = Cafes
        fields = [
            "name_en",
            "name_ka",
            "description_en",
            "description_ka",
            "neighborhood_en",
            "neighborhood_ka",
            "address_en",
            "address_ka",
            "latitude",
            "longitude",
            "price_level",
            "opening_hours",
            "image_url",
            "amenity_ids",
        ]

    def validate_price_level(self, value):
        if value not in (1, 2, 3):
            raise serializers.ValidationError(
                "Price level must be 1, 2, or 3."
            )

        return value

    def validate_amenity_ids(self, value):
        existing_ids = set(
            Amenities.objects.filter(
                amenity_id__in=value
            ).values_list("amenity_id", flat=True)
        )

        missing_ids = set(value) - existing_ids

        if missing_ids:
            raise serializers.ValidationError(
                f"Invalid amenity IDs: {sorted(missing_ids)}"
            )

        return value

    @transaction.atomic
    def create(self, validated_data):
        amenity_ids = validated_data.pop("amenity_ids", [])
        current_time = timezone.now()

        cafe = Cafes.objects.create(
            **validated_data,
            is_active=True,
            created_at=current_time,
            updated_at=current_time,
        )

        for amenity_id in amenity_ids:
            CafeAmenities.objects.create(
                cafe_id=cafe.cafe_id,
                amenity_id=amenity_id,
            )

        return cafe