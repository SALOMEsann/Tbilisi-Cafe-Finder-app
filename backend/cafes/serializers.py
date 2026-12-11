from rest_framework import serializers
from .scoring import calculate_distance
from .models import Cafes, CafeAmenities


class CafeSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    image_urls = serializers.SerializerMethodField()
    distance_km = serializers.SerializerMethodField()
    name = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    neighborhood = serializers.SerializerMethodField()
    address = serializers.SerializerMethodField()
    amenities = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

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
            "image_urls",
            "amenities",
            "average_rating",
            "review_count",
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

    def get_image_urls(self, cafe):
        images = cafe.image_url

        if not isinstance(images, list):
            return []

        request = self.context.get("request")

        urls = [
            image
            for image in images
            if isinstance(image, str) and image.strip()
        ]

        if request is None:
            return urls

        return [
            request.build_absolute_uri(url)
            if url.startswith("/") and not url.startswith("//")
            else url
            for url in urls
        ]


    def get_image_url(self, cafe):
        images = self.get_image_urls(cafe)

        return images[0] if images else None


    def get_average_rating(self, cafe):
        rating = getattr(cafe, "average_rating", None)

        if rating is None:
            return None

        return round(float(rating), 2)

    def get_review_count(self, cafe):
        return getattr(cafe, "review_count", 0)
