import logging
import uuid
from email_guard import _assert_safe_email

logger = logging.getLogger(__name__)
EMAIL_FROM_NAME = "Swasthya Map"


async def send_email(*, to: list[str], subject: str, html: str, idempotency_key: str | None = None) -> str:
    _assert_safe_email(subject, html)
    logger.info("[LOCAL EMAIL] To: %s | Subject: %s | Key: %s", to, subject, idempotency_key)
    return f"local-{uuid.uuid4()}"
