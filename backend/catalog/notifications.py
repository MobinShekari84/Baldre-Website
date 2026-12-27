import logging
from django.conf import settings
from django.core.mail import EmailMessage
from django.utils import timezone
from .models import Studio

logger = logging.getLogger(__name__)


def notify(inquiry):
    if inquiry.notified_at or not settings.EMAIL_HOST or not settings.DEFAULT_FROM_EMAIL:
        return False
    studio = Studio.objects.get(pk=1)
    contact = inquiry.phone_or_email
    body = "\n".join([inquiry.full_name, contact, inquiry.company_or_studio,
                      inquiry.project_type, "", inquiry.message])
    try:
        sent = EmailMessage(
            f"Baldr | پیام سایت #{inquiry.pk}", body, settings.DEFAULT_FROM_EMAIL,
            [studio.inbox or studio.email], reply_to=[contact] if "@" in contact else [],
        ).send()
    except Exception as exc:
        logger.warning("Inquiry %s notification failed (%s)", inquiry.pk, type(exc).__name__)
        return False
    if sent:
        inquiry.notified_at = timezone.now()
        inquiry.save(update_fields=["notified_at"])
    return bool(sent)
