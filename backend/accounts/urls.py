from django.urls import path

from .views import (
    DeactivateAccountView,
    LoginView,
    LogoutView,
    MeView,
    ReactivateAccountView,
    RegisterView,
)


urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("me/", MeView.as_view(), name="me"),
    path(
        "deactivate/",
        DeactivateAccountView.as_view(),
        name="deactivate-account",
    ),
    path(
        "reactivate/",
        ReactivateAccountView.as_view(),
        name="reactivate-account",
    ),
]
