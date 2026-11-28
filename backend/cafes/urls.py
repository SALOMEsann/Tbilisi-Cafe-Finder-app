from django.urls import path
from . import views


urlpatterns = [
    path("", views.cafe_list, name="cafe-list"),
    path("neighborhoods/", views.neighborhood_list, name="neighborhood-list"),
]