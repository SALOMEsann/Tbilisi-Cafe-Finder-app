from contextlib import nullcontext
from io import BytesIO
from types import SimpleNamespace
from unittest.mock import Mock, patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase
from PIL import Image
from rest_framework.test import APIRequestFactory, force_authenticate

from cafes.image_views import upload_cafe_images


def make_test_image(name="photo.jpg"):
    buffer = BytesIO()
    Image.new("RGB", (20, 20), "white").save(
        buffer,
        format="JPEG",
    )

    return SimpleUploadedFile(
        name,
        buffer.getvalue(),
        content_type="image/jpeg",
    )


def make_user(role_id):
    return SimpleNamespace(
        is_authenticated=True,
        is_active=True,
        role_id=role_id,
    )


class CafeImageUploadTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.url = "/api/cafes/15/images/"

    def send_upload(self, files, role_id=3):
        request = self.factory.post(
            self.url,
            {"images": files},
            format="multipart",
        )
        force_authenticate(
            request,
            user=make_user(role_id),
        )
        return upload_cafe_images(request, cafe_id=15)

    def test_moderator_can_upload_multiple_images(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = []

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
            patch(
                "cafes.image_views.default_storage"
            ) as storage,
        ):
            storage.save.side_effect = (
                lambda path, file: path
            )
            storage.url.side_effect = (
                lambda path: f"/media/{path}"
            )

            response = self.send_upload([
                make_test_image("first.jpg"),
                make_test_image("second.jpg"),
            ])

            self.assertEqual(response.status_code, 201)
            self.assertEqual(response.data["uploaded_count"], 2)
            self.assertEqual(len(response.data["image_urls"]), 2)
            self.assertEqual(
                response.data["image_url"],
                response.data["image_urls"][0],
            )
            self.assertEqual(len(cafe.image_url), 2)
            cafe.save.assert_called_once_with(
                update_fields=["image_url"]
            )

    def test_regular_user_cannot_upload(self):
        response = self.send_upload(
            [make_test_image()],
            role_id=1,
        )
        self.assertEqual(response.status_code, 403)

    def test_invalid_image_is_rejected(self):
        fake_image = SimpleUploadedFile(
            "fake.jpg",
            b"This is not a real image.",
            content_type="image/jpeg",
        )

        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = []

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
            patch(
                "cafes.image_views.default_storage"
            ) as storage,
        ):
            response = self.send_upload([fake_image])

            self.assertEqual(response.status_code, 400)
            storage.save.assert_not_called()
            cafe.save.assert_not_called()

    def test_more_than_five_images_are_rejected(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = []

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
            patch(
                "cafes.image_views.default_storage"
            ) as storage,
        ):
            files = [
                make_test_image(f"photo_{i}.jpg")
                for i in range(6)
            ]

            response = self.send_upload(files)

            self.assertEqual(response.status_code, 400)
            storage.save.assert_not_called()
            cafe.save.assert_not_called()


    def test_database_failure_removes_uploaded_files(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = []
        cafe.save.side_effect = RuntimeError("Database failure")

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
            patch(
                "cafes.image_views.default_storage"
            ) as storage,
        ):
            storage.save.side_effect = (
                lambda path, file: path
            )
            storage.url.side_effect = (
                lambda path: f"/media/{path}"
            )

            with self.assertRaises(RuntimeError):
                self.send_upload([make_test_image()])

            storage.save.assert_called_once()
            storage.delete.assert_called_once_with(
                storage.save.call_args.args[0]
            )

    def test_storage_failure_removes_previous_files(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = []

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
            patch(
                "cafes.image_views.default_storage"
            ) as storage,
        ):
            saved_paths = []

            def save_file(path, file):
                if saved_paths:
                    raise OSError("Storage failure")
                saved_paths.append(path)
                return path

            storage.save.side_effect = save_file
            storage.url.side_effect = (
                lambda path: f"/media/{path}"
            )

            with self.assertRaises(OSError):
                self.send_upload([
                    make_test_image("first.jpg"),
                    make_test_image("second.jpg"),
                ])

            storage.delete.assert_called_once_with(
                saved_paths[0]
            )
            cafe.save.assert_not_called()

    def test_nonexistent_cafe_returns_404(self):
        from django.http import Http404

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                side_effect=Http404,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
        ):
            response = self.send_upload(
                [make_test_image()]
            )

            self.assertEqual(response.status_code, 404)


    def test_oversized_image_dimensions_are_rejected(self):
        buffer = BytesIO()

        Image.new("RGB", (6001, 1), "white").save(
            buffer,
            format="PNG",
        )

        oversized_image = SimpleUploadedFile(
            "oversized.png",
            buffer.getvalue(),
            content_type="image/png",
        )

        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = []

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
            patch(
                "cafes.image_views.default_storage"
            ) as storage,
        ):
            response = self.send_upload([oversized_image])

            self.assertEqual(response.status_code, 400)
            storage.save.assert_not_called()
            cafe.save.assert_not_called()