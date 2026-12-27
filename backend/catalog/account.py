import json

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.forms import UserCreationForm
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_http_methods

from .models import Product


@never_cache
@require_http_methods(["GET", "POST"])
def account(request):
    if request.method == "POST":
        try:
            body = json.loads(request.body)
            if not isinstance(body, dict) or not all(isinstance(v, str) for v in body.values()):
                raise ValueError
        except ValueError:
            return JsonResponse({}, status=400)
        action = body.get("action")
        email = body.get("email", "").strip().lower()
        password = body.get("password", "")
        if action in ("register", "login"):
            try:
                validate_email(email)
            except ValidationError:
                return JsonResponse({}, status=400)
            if action == "register":
                form = UserCreationForm(data=dict(username=email, password1=password, password2=password))
                if len(password) < 10 or not form.is_valid():
                    return JsonResponse({}, status=400)
                user = form.save(commit=False)
                user.email = email
                user.first_name = body.get("name", "").strip()
                if len(user.first_name) > 80:
                    return JsonResponse({}, status=400)
                try:
                    with transaction.atomic():
                        user.save()
                except IntegrityError:
                    return JsonResponse({}, status=409)
            else:
                user = authenticate(request, username=email, password=password)
                if not user:
                    return JsonResponse({}, status=401)
            login(request, user)
        elif action == "logout":
            logout(request)
        elif action in ("save", "remove") and request.user.is_authenticated:
            product = Product.objects.filter(slug=body.get("slug")).first()
            if not product:
                return JsonResponse({}, status=404)
            if action == "save":
                product.saved_by.add(request.user)
            else:
                product.saved_by.remove(request.user)
        else:
            return JsonResponse({}, status=403)
    user = request.user
    return JsonResponse({
        "csrf": get_token(request),
        "name": user.get_full_name().strip() if user.is_authenticated else "",
        "email": user.get_username() if user.is_authenticated else "",
        "saved": list(user.saved_products.values("slug", "name_fa", "name_en")) if user.is_authenticated else [],
    })
