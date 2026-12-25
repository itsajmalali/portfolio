import logging
import smtplib
from email.message import EmailMessage

from app.core.config import get_settings

logger = logging.getLogger(__name__)


def send_contact_notification(
    *,
    sender_name: str,
    sender_email: str,
    subject: str,
    message: str,
) -> bool:
    """Send optional SMTP email alert for incoming contact messages."""
    settings = get_settings()
    if not settings.smtp_configured:
        return False

    try:
        email = EmailMessage()
        email["From"] = settings.smtp_from_email
        email["To"] = settings.contact_notify_email
        email["Reply-To"] = sender_email
        email["Subject"] = f"[Portfolio Contact] {subject}"
        email.set_content(
            f"New message from {sender_name} <{sender_email}>\n\n"
            f"Subject: {subject}\n"
            f"{'-' * 40}\n"
            f"{message}\n"
        )

        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as server:
            if settings.smtp_use_tls:
                server.starttls()
            if settings.smtp_user and settings.smtp_password:
                server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(email)
        return True
    except Exception:
        logger.exception("Failed to send optional contact notification email")
        return False
