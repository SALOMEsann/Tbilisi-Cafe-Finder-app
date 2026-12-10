from rest_framework import serializers

from .models import Cafes, CafeAmenities


class CafeSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    neighborhood = serializers.SerializerMethodField()
    address = serializers.SerializerMethodField()
    amenities = serializers.SerializerMethodField()

    class Meta:
        model = Cafes
        fields = [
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