from pathlib import Path
from uuid import uuid4

from PIL import Image, UnidentifiedImageError
from rest_framework.exceptions import ValidationError

MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB
MAX_IMAGE_DIMENSION = 6000
MAX_IMAGE_PIXELS = 20_000_000
MAX_IMAGES_PER_CAFE = 10
MAX_IMAGES_PER_REQUEST = 5

SUPPORTED_FORMATS = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
}


def validate_cafe_images(files, existing_count=0):
    """
    Validate uploaded café photos before saving them.

    Returns the appropriate extensions for each image.
    """
    if not files:
        raise ValidationError(
            {"images": "At least one image is required."}
        )

    if len(files) > MAX_IMAGES_PER_REQUEST:
        raise ValidationError({
            "images": "A maximum of 5 images can be uploaded at once."
        })

    if existing_count + len(files) > MAX_IMAGES_PER_CAFE:
        raise ValidationError({
            "images": "A café can have a maximum of 10 images."
        })

    extensions = []

    for file in files:
        if file.size > MAX_IMAGE_SIZE:
            raise ValidationError({
                "images": "Each image must be 5 MB or smaller."
            })

        if file.size == 0:
            raise ValidationError({
                "images": "Empty image files are not allowed."
            })

        try:
            file.seek(0)


            with Image.open(file) as image:
                image_format = image.format
                width, height = image.size

                if (
                    width <= 0
                    or height <= 0
                    or width > MAX_IMAGE_DIMENSION
                    or height > MAX_IMAGE_DIMENSION
                    or width * height > MAX_IMAGE_PIXELS
                ):
                    raise ValidationError({
                        "images": (
                            "Image dimensions exceed the allowed limits."
                        )
                    })

                image.verify()


            if image_format not in SUPPORTED_FORMATS:
                raise ValidationError({
                    "images": "Only JPEG, PNG, and WebP images are supported."
                })

            extensions.append(
                SUPPORTED_FORMATS[image_format]
            )

        except (
            UnidentifiedImageError,
            OSError,
            ValueError,
            Image.DecompressionBombError,
        ) as error:
            raise ValidationError({
                "images": "One or more uploaded files are not valid images."
            }) from error

        finally:
            file.seek(0)

    return extensions


def build_cafe_image_path(cafe_id, extension):
    """
    Generate a unique storage path for an image.
    """
    filename = f"{uuid4().hex}{extension}"

    return str(
        Path("cafes") / f"cafe_{cafe_id}" / filename
    )