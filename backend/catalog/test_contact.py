from unittest.mock import patch
from django.contrib.auth import get_user_model
from django.core import mail
from django.core.cache import cache
from django.test import TestCase, override_settings
from django.urls import reverse
from .models import ConsultationInquiry, Studio


@override_settings(EMAIL_HOST="smtp.example.invalid", DEFAULT_FROM_EMAIL="studio@example.invalid",
                   EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
class ContactTests(TestCase):
    def setUp(self):
        cache.clear()
        self.addCleanup(cache.clear)
        self.data = dict(full_name="Test", phone_or_email="visitor@example.invalid",
                         project_type="Studio", message="نور اتاق")
        self.url = reverse("api-inquiries")

    def editor(self):
        self.client.force_login(get_user_model().objects.create_superuser("editor", password=None))

    def test_edit_and_delivery(self):
        self.editor()
        studio = Studio.objects.get()
        fields = {k: getattr(studio, k) for k in ("phone", "address_en", "hours_en", "hours_fa", "about_en")}
        fields.update(email="public@example.invalid", inbox="private@example.invalid",
                      address_fa="تهران", about_fa="معرفی")
        result = self.client.post(reverse("admin:catalog_studio_change", args=[1]), fields)
        self.assertEqual(result.status_code, 302)
        self.client.logout()
        info = self.client.get("/api/homepage/").json()["studio"]
        self.assertNotIn("inbox", info)
        self.assertEqual(info["about_fa"], "معرفی")
        self.assertEqual(info["address_fa"], "تهران")
        self.assertEqual(self.client.post(self.url, self.data).status_code, 201)
        self.assertIsNotNone(ConsultationInquiry.objects.get().notified_at)
        self.assertEqual(mail.outbox[0].to, [fields["inbox"]])
        self.assertEqual(mail.outbox[0].reply_to, [self.data["phone_or_email"]])
        self.assertIn(self.data["message"], mail.outbox[0].body)

    def test_failure_and_admin_retry(self):
        with patch("catalog.notifications.EmailMessage.send", side_effect=TimeoutError):
            self.assertEqual(self.client.post(self.url, self.data).status_code, 201)
        item = ConsultationInquiry.objects.get()
        self.assertIsNone(item.notified_at)
        self.editor()
        for _ in range(2):
            self.client.post(reverse("admin:catalog_consultationinquiry_changelist"),
                             {"action":"retry", "_selected_action":[item.pk]})
        self.assertEqual(len(mail.outbox), 1)
        item.refresh_from_db()
        self.assertIsNotNone(item.notified_at)

    @override_settings(EMAIL_HOST="")
    def test_validation_and_throttle(self):
        for invalid in [{"message": " "}, {"phone_or_email": "abc"}, {"message": "a"*4001}]:
            self.assertEqual(self.client.post(self.url, self.data | invalid).status_code, 400)
        for _ in range(2):
            self.assertEqual(self.client.post(self.url, self.data | {"phone_or_email":"۰۹۱۲۱۲۳۴۵۶۷"}).status_code, 201)
        self.assertEqual(self.client.post(self.url, self.data).status_code, 429)
        self.assertEqual(ConsultationInquiry.objects.filter(notified_at=None).count(), 2)
        self.assertEqual(self.client.get(self.url, REMOTE_ADDR="192.0.2.1").status_code, 405)

    def test_catalog_editor_uploads(self):
        from tempfile import TemporaryDirectory
        from .models import Category
        from .test_homepage_sections import HomepageSectionsTests
        self.editor()
        category = Category.objects.create(slug="pendant", name_fa="آویز", name_en="Pendant")
        with TemporaryDirectory() as folder, self.settings(MEDIA_ROOT=folder):
            def add(name, fields):
                url = reverse("admin:catalog_" + name + "_add")
                form = self.client.get(url).context["adminform"].form
                values = {field.name: field.value() for field in form if field.value() is not None}
                values.update(fields, cover=HomepageSectionsTests.upload(name+".webp"),
                              alternate=HomepageSectionsTests.upload(name+"2.webp"))
                result = self.client.post(url, values)
                if result.status_code != 302:
                    self.fail(result.context["adminform"].form.errors)

            add("product", dict(sku="TEST-1", slug="test-1", category=category.pk,
                                name_en="Test", name_fa="چراغ", short_description_en="Test",
                                short_description_fa="چراغ"))
            add("architecturalproject", dict(slug="test-project", title_fa="خانه", title_en="Home",
                location_en="Tehran", location_fa="تهران", architect_fa="تست", architect_en="Test",
                sector_en="Home", sector_fa="خانه", summary_en="Test", summary_fa="خانه",
                luminaires_used=["TEST-1"]))
            data = self.client.get("/api/homepage/").json()
            product = data["products"][0]["media"]
            project = data["projects"][0]
            self.assertEqual(project["luminaires_used"], ["TEST-1"])
            self.assertTrue(product["hero_image_url"].endswith("/product.webp"))
            self.assertTrue(product["gallery_images"][1].endswith("/product2.webp"))
            self.assertTrue(project["image_url"].endswith("/architecturalproject.webp"))
            self.assertTrue(project["gallery_images"][1].endswith("/architecturalproject2.webp"))
