import os
import tempfile
from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

# Point settings at temp upload dir before importing app
_TEMP_DIR = tempfile.mkdtemp(prefix="portfolio_test_")
os.environ["APP_ENV"] = "testing"
os.environ["DATABASE_URL"] = f"sqlite:///{_TEMP_DIR}/test.db"
os.environ["UPLOAD_DIR"] = f"{_TEMP_DIR}/uploads"
os.environ["COOKIE_SECURE"] = "false"
os.environ["LOGIN_RATE_LIMIT_MAX_ATTEMPTS"] = "5"

from app.core.config import get_settings  # noqa: E402
from app.core.database import Base, get_db  # noqa: E402
from app.core.security import hash_password, login_rate_limiter  # noqa: E402
from app.main import create_app  # noqa: E402
from app.models import AdminUser  # noqa: E402
from app.services.seed_service import seed_database  # noqa: E402

get_settings.cache_clear()

ADMIN_EMAIL = "admin-test@example.com"
ADMIN_PASS = "StrongTestPassword!987"


@pytest.fixture()
def db_session(tmp_path: Path) -> Generator[Session, None, None]:
    db_file = tmp_path / "case.db"
    engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
        future=True,
    )
    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)

    session = TestingSession()
    try:
        seed_database(session)
        session.add(
            AdminUser(
                email=ADMIN_EMAIL,
                full_name="Test Admin",
                password_hash=hash_password(ADMIN_PASS),
                is_active=True,
            )
        )
        session.commit()
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    login_rate_limiter._attempts.clear()
    app = create_app()

    def _override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def auth_client(client: TestClient) -> TestClient:
    res = client.post(
        "/api/admin/auth/login",
        json={"email": ADMIN_EMAIL, "password": ADMIN_PASS},
    )
    assert res.status_code == 200, res.text
    assert res.json()["authenticated"] is True
    return client
