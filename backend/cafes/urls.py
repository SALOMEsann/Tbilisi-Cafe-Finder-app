from django.urls import path
from . import views
from .image_views import upload_cafe_images


urlpatterns = [
    path("", views.cafe_list, name="cafe-list"),
    path("neighborhoods/", views.neighborhood_list, name="neighborhood-list"),
    path(
        "<int:cafe_id>/images/",
        upload_cafe_images,
        name="cafe-image-upload",
    ),
]