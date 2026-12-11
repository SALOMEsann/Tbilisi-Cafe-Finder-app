from django.db import models

class Cafes(models.Model):
    cafe_id = models.AutoField(primary_key=True)

    # New bilingual fields.
    name_en = models.CharField(max_length=150)
    name_ka = models.CharField(max_length=150)

    description_en = models.TextField()
    description_ka = models.TextField()

    neighborhood_en = models.CharField(max_length=100)
    neighborhood_ka = models.CharField(max_length=100)

    address_en = models.CharField(max_length=255)
    address_ka = models.CharField(max_length=255)

    # Existing cafe information.
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    price_level = models.SmallIntegerField()
    opening_hours = models.TextField(blank=True, null=True)
    image_url = models.JSONField(
        default=list,
        blank=True,
        null=True,
)

    is_active = models.BooleanField()
    created_at = models.DateTimeField()
    updated_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = "cafes"


class Amenities(models.Model):
    amenity_id = models.AutoField(primary_key=True)

    # New bilingual fields.
    name_en = models.CharField(max_length=100, unique=True)
    name_ka = models.CharField(max_length=100, unique=True)

    class Meta:
        managed = False
        db_table = "amenities"


class CafeAmenities(models.Model):
    pk = models.CompositePrimaryKey("cafe_id", "amenity_id")

    cafe = models.ForeignKey(
        Cafes,
        on_delete=models.DO_NOTHING,
    )
    amenity = models.ForeignKey(
        Amenities,
        on_delete=models.DO_NOTHING,
    )

    class Meta:
        managed = False
        db_table = "cafe_amenities"


class FoodCategories(models.Model):
    category_id = models.AutoField(primary_key=True)

    # New bilingual fields.
    name_en = models.CharField(max_length=100, unique=True)
    name_ka = models.CharField(max_length=100, unique=True)

    class Meta:
        managed = False
        db_table = "food_categories"


class CafeFoodCategories(models.Model):
    pk = models.CompositePrimaryKey("cafe_id", "category_id")

    cafe = models.ForeignKey(
        Cafes,
        on_delete=models.DO_NOTHING,
    )
    category = models.ForeignKey(
        FoodCategories,
        on_delete=models.DO_NOTHING,
    )

    class Meta:
        managed = False
        db_table = "cafe_food_categories"


class Review(models.Model):
    review_id = models.AutoField(primary_key=True)

    cafe = models.ForeignKey(
        Cafes,
        on_delete=models.DO_NOTHING,
        db_column="cafe_id",
        related_name="reviews",
    )

    user_id = models.IntegerField()

    rating = models.SmallIntegerField()

    review_text = models.TextField(
        blank=True,
        null=True,
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField()
    updated_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = "reviews"
