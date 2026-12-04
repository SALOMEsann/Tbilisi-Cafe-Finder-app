from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .permissions import IsAuthenticatedActiveUser
from .serializers import RegistrationSerializer, UserSerializer
from .models import User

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
