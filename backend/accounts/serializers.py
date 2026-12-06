from rest_framework import serializers

from .models import ModeratorRequest, User

class RegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8,
    )

    class Meta:
        model = User
        fields = [
            "full_name",
            "email",
            "password",
        ]

    def validate_email(self, value):
        email = value.strip().lower()

        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return email

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data["email"],
            full_name=validated_data["full_name"],
            password=validated_data["password"],
        )


class UserSerializer(serializers.ModelSerializer):
    role = serializers.CharField(
        source="role.role_name",
        read_only=True,
    )

    class Meta:
        model = User
        fields = [
            "user_id",
            "full_name",
            "email",
            "role",
            "is_active",
            "created_at",
        ]
        read_only_fields = [
            "user_id",
            "role",
            "is_active",
            "created_at",
        ]
class ModeratorRequestSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    reviewed_by = UserSerializer(read_only=True)

    class Meta:
        model = ModeratorRequest
        fields = [
            "request_id",
            "user",
            "status",
            "reason",
            "requested_at",
            "reviewed_at",
            "reviewed_by",
        ]
        read_only_fields = [
            "request_id",
            "user",
            "status",
            "requested_at",
            "reviewed_at",
            "reviewed_by",
        ]
