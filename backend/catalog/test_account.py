from django.test import TestCase, Client
from .models import Category, Product


class AccountTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.url = "/api/account/"
        self.token = self.client.get(self.url).json()["csrf"]
        Product.objects.create(slug="sample", sku="sample", category=Category.objects.create(slug="pendant"))
        self.credentials = {"email": "visitor@example.invalid", "password": "Synthetic-test-538"}

    def send(self, action, **data):
        response = self.client.post(self.url, {"action": action, **data},
                                    content_type="application/json", HTTP_X_CSRFTOKEN=self.token,
                                    HTTP_ORIGIN="http://localhost:3000")
        if response.status_code == 200:
            self.token = response.json()["csrf"]
        return response

    def test_selection(self):
        self.assertEqual(self.send("save", slug="sample").status_code, 403)
        self.assertEqual(self.send("register", **self.credentials).status_code, 200)
        for _ in range(2):
            self.assertEqual(len(self.send("save", slug="sample").json()["saved"]), 1)
        self.assertEqual(self.send("save", slug="unknown").status_code, 404)
        self.assertFalse(self.send("logout").json()["saved"])
        self.assertEqual(self.send("login", **self.credentials).json()["saved"][0]["slug"], "sample")
        self.assertFalse(self.send("remove", slug="sample").json()["saved"])

    def test_csrf(self):
        self.assertEqual(self.client.post(self.url, {"action": "register", **self.credentials},
                                          content_type="application/json").status_code, 403)

    def test_display_name(self):
        registered = self.send("register", name="  نور  ", **self.credentials)
        self.assertEqual(registered.json()["name"], "نور")
        self.assertEqual(self.send("logout").json()["name"], "")
        self.assertEqual(self.send("login", **self.credentials).json()["name"], "نور")
