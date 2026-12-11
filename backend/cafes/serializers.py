from rest_framework import serializers
from .scoring import calculate_distance
from .models import Cafes, CafeAmenities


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
