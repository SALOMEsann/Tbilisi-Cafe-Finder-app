from django.core.files.storage import default_storage
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.decorators import (
    api_view,
    parser_classes,
    permission_classes,
)
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response

from accounts.permissions import IsModeratorOrAdministrator

from .image_uploads import (
    build_cafe_image_path,
    validate_cafe_images,
)
from .models import Cafes


@api_view(["POST"])
@permission_classes([IsModeratorOrAdministrator])
@parser_classes([MultiPartParser])
def upload_cafe_images(request, cafe_id):
    files = request.FILES.getlist("images")

    saved_paths = []

    try:
        with transaction.atomic():
            cafe = get_object_or_404(
                Cafes.objects.select_for_update(),
                cafe_id=cafe_id,
            )

            existing_images = cafe.image_url or []

            if not isinstance(existing_images, list):
                return Response(
                    {"error": "Invalid existing image data."},
                    status=status.HTTP_409_CONFLICT,
                )

            extensions = validate_cafe_images(
                files,
                existing_count=len(existing_images),
            )

            new_urls = []

            for file, extension in zip(files, extensions):
                relative_path = build_cafe_image_path(
                    cafe.cafe_id,
                    extension,
                )

                saved_path = default_storage.save(
                    relative_path,
                    file,
                )

                saved_paths.append(saved_path)

                image_url = default_storage.url(saved_path)
                new_urls.append(image_url)

                updated_images = existing_images + new_urls

            cafe.image_url = updated_images
            cafe.save(update_fields=["image_url"])

            # Prepare the response before the transaction commits.
            absolute_urls = [
                request.build_absolute_uri(url)
                for url in updated_images
            ]

            response_data = {
                "message": "Images uploaded successfully.",
                "cafe_id": cafe.cafe_id,
                "image_url": (
                    absolute_urls[0] if absolute_urls else None
                ),
                "image_urls": absolute_urls,
                "uploaded_count": len(new_urls),
            }



            return Response(
            response_data,
            status=status.HTTP_201_CREATED,
        )


    except Exception:
        # Remove files if saving or committing fails.
        for saved_path in saved_paths:
            default_storage.delete(saved_path)

        raise