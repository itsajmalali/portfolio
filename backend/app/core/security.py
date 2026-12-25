import hashlib
import hmac
import secrets
import threading
import time
from collections import defaultdict, deque

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

from app.core.config import get_settings

_hasher = PasswordHasher(time_cost=2, memory_cost=65536, parallelism=2)


def hash_password(plain_password: str) -> str:
    return _hasher.hash(plain_password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    try:
        return _hasher.verify(password_hash, plain_password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def generate_session_token() -> str:
    return secrets.token_urlsafe(32)


def hash_session_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def privacy_hash(value: str | None, *, scope: str = "analytics") -> str | None:
    """One-way keyed hash so raw IP addresses are never stored."""
    if not value:
        return None
    settings = get_settings()
    day_bucket = time.strftime("%Y-%m-%d", time.gmtime()) if scope == "analytics" else "static"
    msg = f"{scope}:{day_bucket}:{value}".encode("utf-8")
    return hmac.new(settings.analytics_salt.encode("utf-8"), msg, hashlib.sha256).hexdigest()[:32]


class LoginRateLimiter:
    """Simple thread-safe sliding-window login attempt limiter."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._attempts: dict[str, deque[float]] = defaultdict(deque)

    def _prune(self, bucket: deque[float], now: float, window_seconds: int) -> None:
        cutoff = now - window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()

    def is_blocked(self, key: str, max_attempts: int, window_seconds: int) -> bool:
        now = time.monotonic()
        with self._lock:
            bucket = self._attempts[key]
            self._prune(bucket, now, window_seconds)
            return len(bucket) >= max_attempts

    def record_failure(self, key: str, window_seconds: int) -> None:
        now = time.monotonic()
        with self._lock:
            bucket = self._attempts[key]
            self._prune(bucket, now, window_seconds)
            bucket.append(now)

    def reset(self, key: str) -> None:
        with self._lock:
            self._attempts.pop(key, None)


login_rate_limiter = LoginRateLimiter()
