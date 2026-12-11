from contextlib import nullcontext
from io import BytesIO
from types import SimpleNamespace
from unittest.mock import Mock, patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase
from PIL import Image
from rest_framework.test import APIRequestFactory, force_authenticate

from cafes.image_views import upload_cafe_images, delete_cafe_image, set_primary_cafe_image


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


class CafeImageDeletionTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.url = "/api/cafes/15/images/delete/"

        self.first_image = (
            "/media/cafes/cafe_15/"
            + "a" * 32
            + ".jpg"
        )
        self.second_image = (
            "/media/cafes/cafe_15/"
            + "b" * 32
            + ".jpg"
        )

    def send_delete(self, image_url, role_id=3):
        request = self.factory.delete(
            self.url,
            {"image_url": image_url},
            format="json",
        )
        force_authenticate(
            request,
            user=make_user(role_id),
        )

        return delete_cafe_image(request, cafe_id=15)

    def test_moderator_can_delete_primary_image(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = [
            self.first_image,
            self.second_image,
        ]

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
                "cafes.image_views.transaction.on_commit"
            ) as on_commit,
        ):
            response = self.send_delete(self.first_image)

            self.assertEqual(response.status_code, 200)
            self.assertEqual(
                cafe.image_url,
                [self.second_image],
            )
            self.assertEqual(
                response.data["image_urls"],
                [f"http://testserver{self.second_image}"],
            )
            self.assertEqual(
                response.data["image_url"],
                f"http://testserver{self.second_image}",
            )
            cafe.save.assert_called_once_with(
                update_fields=["image_url"]
            )
            on_commit.assert_called_once()

    def test_deleting_last_image_leaves_empty_list(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = [self.first_image]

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
                "cafes.image_views.transaction.on_commit"
            ),
        ):
            response = self.send_delete(self.first_image)

            self.assertEqual(response.status_code, 200)
            self.assertEqual(cafe.image_url, [])
            self.assertEqual(response.data["image_urls"], [])
            self.assertIsNone(response.data["image_url"])

    def test_regular_user_cannot_delete_image(self):
        response = self.send_delete(
            self.first_image,
            role_id=1,
        )

        self.assertEqual(response.status_code, 403)

    def test_image_not_belonging_to_cafe_is_rejected(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = [self.first_image]

        another_image = (
            "/media/cafes/cafe_20/"
            + "c" * 32
            + ".jpg"
        )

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
            response = self.send_delete(another_image)

            self.assertEqual(response.status_code, 404)
            cafe.save.assert_not_called()
            storage.delete.assert_not_called()

    def test_missing_image_url_is_rejected(self):
        response = self.send_delete("")

        self.assertEqual(response.status_code, 400)


class CafePrimaryImageTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.url = "/api/cafes/15/images/primary/"

        self.first_image = "/media/cafes/cafe_15/first.jpg"
        self.second_image = "/media/cafes/cafe_15/second.jpg"
        self.third_image = "/media/cafes/cafe_15/third.jpg"

    def send_patch(self, image_url, role_id=3):
        request = self.factory.patch(
            self.url,
            {"image_url": image_url},
            format="json",
        )
        force_authenticate(
            request,
            user=make_user(role_id),
        )

        return set_primary_cafe_image(request, cafe_id=15)

    def test_moderator_can_change_primary_image(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = [
            self.first_image,
            self.second_image,
            self.third_image,
        ]

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
        ):
            response = self.send_patch(self.third_image)

            self.assertEqual(response.status_code, 200)
            self.assertEqual(
                cafe.image_url,
                [
                    self.third_image,
                    self.first_image,
                    self.second_image,
                ],
            )
            self.assertEqual(
                response.data["image_url"],
                f"http://testserver{self.third_image}",
            )
            cafe.save.assert_called_once_with(
                update_fields=["image_url"]
            )

    def test_already_primary_image_remains_first(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = [
            self.first_image,
            self.second_image,
        ]

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
        ):
            response = self.send_patch(self.first_image)

            self.assertEqual(response.status_code, 200)
            self.assertEqual(
                cafe.image_url,
                [self.first_image, self.second_image],
            )

    def test_absolute_image_url_is_accepted(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = [
            self.first_image,
            self.second_image,
        ]

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
        ):
            response = self.send_patch(
                f"http://testserver{self.second_image}"
            )

            self.assertEqual(response.status_code, 200)
            self.assertEqual(
                cafe.image_url[0],
                self.second_image,
            )

    def test_regular_user_cannot_change_primary_image(self):
        response = self.send_patch(
            self.second_image,
            role_id=1,
        )

        self.assertEqual(response.status_code, 403)

    def test_unknown_image_is_rejected(self):
        cafe = Mock()
        cafe.cafe_id = 15
        cafe.image_url = [self.first_image]

        with (
            patch(
                "cafes.image_views.get_object_or_404",
                return_value=cafe,
            ),
            patch(
                "cafes.image_views.transaction.atomic",
                return_value=nullcontext(),
            ),
        ):
            response = self.send_patch(
                "/media/cafes/cafe_20/other.jpg"
            )

            self.assertEqual(response.status_code, 404)
            cafe.save.assert_not_called()
            