from django.urls import path
from .views import (
    AdminModeratorRequestListView,
    AdminReviewModeratorRequestView,
    DeactivateAccountView,
    LoginView,
    LogoutView,
    MeView,
    ModeratorRequestView,
    ReactivateAccountView,
    RegisterView,
)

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
    path(
        "moderator-request/",
         ModeratorRequestView.as_view(),
         name="moderator-request",
    ),
    path(
         "admin/moderator-requests/",
         AdminModeratorRequestListView.as_view(),
         name="admin-moderator-requests",
    ),
    path(
         "admin/moderator-requests/<int:request_id>/review/",
         AdminReviewModeratorRequestView.as_view(),
         name="admin-review-moderator-request",
     ),
]
