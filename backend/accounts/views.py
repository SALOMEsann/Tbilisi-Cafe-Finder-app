from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .permissions import IsAdministrator, IsAuthenticatedActiveUser
from .serializers import (
    ModeratorRequestSerializer,
    RegistrationSerializer,
    UserSerializer,
)
from .models import ModeratorRequest, User

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.save()
        token = Token.objects.create(user=user)

        return Response(
            {
                "token": token.key,
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        password = request.data.get("password", "")

        if not email or not password:
            return Response(
                {
                    "detail": "Email and password are required."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(
            request=request,
            username=email,
            password=password,
        )

        if user is None:
            return Response(
                {
                    "detail": "Invalid email or password."
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )

        token, created = Token.objects.get_or_create(user=user)

        return Response(
            {
                "token": token.key,
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()

        return Response(
            {
                "detail": "Successfully logged out."
            },
            status=status.HTTP_200_OK,
        )


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            UserSerializer(request.user).data,
            status=status.HTTP_200_OK,
        )
class DeactivateAccountView(APIView):
    permission_classes = [IsAuthenticatedActiveUser]

    def post(self, request):
        confirmed = request.data.get("confirm", False)

        if confirmed is not True:
            return Response(
                {
                    "detail": "Account deactivation must be confirmed."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        user.is_active = False
        user.inactive_since = timezone.now()
        user.save(
            update_fields=[
                "is_active",
                "inactive_since",
            ]
        )

        # Invalidate the current authentication token.
        Token.objects.filter(user=user).delete()

        return Response(
            {
                "detail": "Account deactivated successfully."
            },
            status=status.HTTP_200_OK,
        )
class ReactivateAccountView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        password = request.data.get("password", "")

        if not email or not password:
            return Response(
                {
                    "detail": "Email and password are required."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = User.objects.get(
                email__iexact=email,
                is_active=False,
            )
        except User.DoesNotExist:
            return Response(
                {
                    "detail": "Invalid account information."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not user.check_password(password):
            return Response(
                {
                    "detail": "Invalid account information."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.is_active = True
        user.inactive_since = None
        user.save(
            update_fields=[
                "is_active",
                "inactive_since",
            ]
        )

        token, created = Token.objects.get_or_create(user=user)

        return Response(
            {
                "token": token.key,
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )
class ModeratorRequestView(APIView):
    permission_classes = [IsAuthenticatedActiveUser]

    def get(self, request):
        moderator_request = (
            ModeratorRequest.objects
            .filter(user=request.user)
            .first()
        )

        if moderator_request is None:
            return Response(
                {"status": "none"},
                status=status.HTTP_200_OK,
            )

        return Response(
            ModeratorRequestSerializer(moderator_request).data,
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        if request.user.role_id != 1:
            return Response(
                {
                    "detail": (
                        "Only Regular Users can request "
                        "Moderator status."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        existing_request = (
            ModeratorRequest.objects
            .filter(
                user=request.user,
                status=ModeratorRequest.Status.PENDING,
            )
            .first()
        )

        if existing_request is not None:
            return Response(
                {"detail": "You already have a pending request."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        reason = request.data.get("reason", "").strip()

        moderator_request = ModeratorRequest.objects.create(
            user=request.user,
            reason=reason,
        )

        return Response(
            ModeratorRequestSerializer(moderator_request).data,
            status=status.HTTP_201_CREATED,
        )


class AdminModeratorRequestListView(APIView):
    permission_classes = [IsAdministrator]

    def get(self, request):
        requests = ModeratorRequest.objects.all()

        return Response(
            ModeratorRequestSerializer(requests, many=True).data,
            status=status.HTTP_200_OK,
        )


class AdminReviewModeratorRequestView(APIView):
    permission_classes = [IsAdministrator]

    def post(self, request, request_id):
        decision = request.data.get("decision", "").strip().lower()

        if decision not in ["approve", "reject"]:
            return Response(
                {
                    "detail": (
                        "Decision must be either "
                        "'approve' or 'reject'."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            moderator_request = ModeratorRequest.objects.get(
                request_id=request_id
            )
        except ModeratorRequest.DoesNotExist:
            return Response(
                {"detail": "Moderator request not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if moderator_request.status != ModeratorRequest.Status.PENDING:
            return Response(
                {"detail": "This request has already been reviewed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        moderator_request.status = (
            ModeratorRequest.Status.APPROVED
            if decision == "approve"
            else ModeratorRequest.Status.REJECTED
        )
        moderator_request.reviewed_by = request.user
        moderator_request.reviewed_at = timezone.now()
        moderator_request.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
            ]
        )

        if decision == "approve":
            moderator_request.user.role_id = 3
            moderator_request.user.save(update_fields=["role_id"])

        return Response(
            ModeratorRequestSerializer(moderator_request).data,
            status=status.HTTP_200_OK,
        )
