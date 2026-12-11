import logging
import re
from pathlib import PurePosixPath
from urllib.parse import urlsplit

from django.conf import settings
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


logger = logging.getLogger(__name__)


def absolute_image_urls(request, images):
    return [
        request.build_absolute_uri(url)
        for url in images
    ]


def image_response_data(request, cafe, images):
    urls = absolute_image_urls(request, images)

    return {
        "cafe_id": cafe.cafe_id,
        "image_url": urls[0] if urls else None,
        "image_urls": urls,
    }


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

                new_urls.append(
                    default_storage.url(saved_path)
                )

            updated_images = existing_images + new_urls

            cafe.image_url = updated_images
            cafe.save(update_fields=["image_url"])

            response_data = image_response_data(
                request,
                cafe,
                updated_images,
            )
            response_data.update({
                "message": "Images uploaded successfully.",
                "uploaded_count": len(new_urls),
            })

    except Exception:
        for saved_path in saved_paths:
            try:
                default_storage.delete(saved_path)
            except Exception:
                logger.exception(
                    "Failed to clean up uploaded file: %s",
                    saved_path,
                )
        raise

    return Response(
        response_data,
        status=status.HTTP_201_CREATED,
    )


def delete_stored_cafe_file(path):
    """
    Remove an uploaded file after the database transaction
    commits. Log failures so orphaned files can be cleaned up.
    """
    try:
        default_storage.delete(path)
    except Exception:
        logger.exception(
            "Could not delete café image: %s",
            path,
        )


@api_view(["DELETE"])
@permission_classes([IsModeratorOrAdministrator])
def delete_cafe_image(request, cafe_id):
    image_url = request.data.get("image_url")

    if not isinstance(image_url, str) or not image_url.strip():
        return Response(
            {"error": "image_url is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    image_url = image_url.strip()
    parsed = urlsplit(image_url)

    if parsed.scheme or parsed.netloc:
        if (
            parsed.scheme not in ("http", "https")
            or parsed.netloc != request.get_host()
        ):
            return Response(
                {"error": "Invalid image URL."},
                status=status.HTTP_400_BAD_REQUEST,
            )

    if parsed.query or parsed.fragment:
        return Response(
            {"error": "Invalid image URL."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    target_url = parsed.path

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

        if target_url not in existing_images:
            return Response(
                {"error": "Image not found for this café."},
                status=status.HTTP_404_NOT_FOUND,
            )

        updated_images = [
            url
            for url in existing_images
            if url != target_url
        ]

        cafe.image_url = updated_images
        cafe.save(update_fields=["image_url"])

        # Only delete locally managed files that match our
        # café-specific upload directory and filename format.
        media_prefix = (
            f"{settings.MEDIA_URL.rstrip('/')}/"
            f"cafes/cafe_{cafe_id}/"
        )

        if target_url.startswith(media_prefix):
            filename = target_url.removeprefix(media_prefix)
            path = PurePosixPath(filename)

            if (
                len(path.parts) == 1
                and re.fullmatch(
                    r"[0-9a-f]{32}\.(jpg|png|webp)",
                    filename,
                )
            ):
                storage_path = (
                    f"cafes/cafe_{cafe_id}/{filename}"
                )

                transaction.on_commit(
                    lambda p=storage_path: delete_stored_cafe_file(p)
                )

        response_data = image_response_data(
            request,
            cafe,
            updated_images,
        )
        response_data["message"] = (
            "Image removed successfully."
        )

    return Response(
        response_data,
        status=status.HTTP_200_OK,
    )