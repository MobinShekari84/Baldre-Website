from io import BytesIO
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.urls import reverse
from PIL import Image

from .models import HomepageSection


class HomepageSectionsTests(TestCase):
    def setUp(self):
        self.studio = HomepageSection.objects.get(section="studio")
        self.studio_admin = reverse("admin:catalog_homepagesection_change", args=[self.studio.pk])
        self.client.force_login(get_user_model().objects.create_superuser("editor", password=None))
        media = TemporaryDirectory()
        self.addCleanup(media.cleanup)
        settings = self.settings(MEDIA_ROOT=media.name)
        settings.enable()
        self.addCleanup(settings.disable)

    @staticmethod
    def upload(name, image_format="WEBP"):
        buffer = BytesIO()
        Image.new("RGB", (10, 10), "white").save(buffer, format=image_format)
        return SimpleUploadedFile(name, buffer.getvalue())

    def test_admin_saves_bilingual_copy_and_three_ordered_images(self):
        response = self.client.post(self.studio_admin, {
            "title_fa": "عنوان نمونه",
            "title_en": "Sample title",
            "body_fa": "متن نمونه",
            "body_en": "Sample body",
            "image": self.upload("first.webp"),
            "image_2": self.upload("second.webp"),
            "image_3": self.upload("third.webp"),
            "_save": "Save",
        })
        self.assertEqual(response.status_code, 302)

        self.client.logout()
        sections = self.client.get(reverse("api-homepage")).json()["sections"]
        studio = sections["studio"]
        self.assertEqual(studio, {
            "title_fa": "عنوان نمونه",
            "title_en": "Sample title",
            "body_fa": "متن نمونه",
            "body_en": "Sample body",
            "images": [
                f"http://testserver/media/homepage/{name}.webp"
                for name in ("first", "second", "third")
            ],
        })
        self.assertEqual(len(sections), 6)

    def test_admin_rejects_a_png_renamed_to_webp(self):
        response = self.client.post(self.studio_admin, {
            "title_en": "Invalid upload",
            "image": self.upload("fake.webp", image_format="PNG"),
            "_save": "Save",
        })
        self.assertContains(response, "فقط تصویر با فرمت WebP بارگذاری کنید.")
        self.studio.refresh_from_db()
        self.assertFalse(self.studio.image)
        self.assertNotEqual(self.studio.title_en, "Invalid upload")

    def test_other_sections_cannot_store_a_second_image(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            HomepageSection.objects.filter(section="projects").update(image_2="homepage/extra.webp")

    def test_product_day_and_night(self):
        product = HomepageSection.objects.get(section="product")
        url = reverse("admin:catalog_homepagesection_change", args=[product.pk])
        response = self.client.post(url, {
            "image": self.upload("day.webp"),
            "image_2": self.upload("night.webp"),
            "_save": "Save",
        })
        self.assertEqual(response.status_code, 302)
        images = self.client.get(reverse("api-homepage")).json()["sections"]["product"]["images"]
        self.assertEqual([url.split("/")[-1] for url in images], ["day.webp", "night.webp"])
