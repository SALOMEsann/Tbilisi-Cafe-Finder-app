from django.urls import path
from . import views
from .image_views import (
    upload_cafe_images,
    delete_cafe_image,
)


urlpatterns = [
    path("", views.cafe_list, name="cafe-list"),
    path("neighborhoods/", views.neighborhood_list, name="neighborhood-list"),
    path(
        "<int:cafe_id>/images/",
        upload_cafe_images,
        name="cafe-image-upload",
    ),
    path(
        "<int:cafe_id>/images/delete/",
        delete_cafe_image,
        name="cafe-image-delete",
    ),
]