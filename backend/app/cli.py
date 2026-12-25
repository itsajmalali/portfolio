import argparse
import getpass
import os
import sys

from sqlalchemy import select

from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password
from app.models import AdminUser
from app.services.seed_service import seed_database


def cmd_init_db(_args: argparse.Namespace) -> None:
    Base.metadata.create_all(bind=engine)
    print("Database schema ensured.")


def cmd_seed(_args: argparse.Namespace) -> None:
    with SessionLocal() as db:
        counts = seed_database(db)
    if counts:
        print("Seeded new records:", counts)
    else:
        print("Database already seeded. No existing records were overwritten.")


def cmd_create_admin(args: argparse.Namespace) -> None:
    email = args.email.strip().lower()
    full_name = args.name.strip()

    password = os.environ.get("ADMIN_PASSWORD")
    if not password:
        password = getpass.getpass("Admin password (min 10 chars): ")
        confirm = getpass.getpass("Confirm password: ")
        if password != confirm:
            print("Error: passwords do not match.", file=sys.stderr)
            sys.exit(1)

    if len(password) < 10:
        print("Error: password must be at least 10 characters.", file=sys.stderr)
        sys.exit(1)

    with SessionLocal() as db:
        existing = db.scalar(select(AdminUser).where(AdminUser.email == email))
        if existing:
            if args.reset_password:
                existing.password_hash = hash_password(password)
                existing.full_name = full_name or existing.full_name
                existing.is_active = True
                db.commit()
                print(f"Updated password for admin user '{email}'.")
                return
            print(
                f"Error: admin user '{email}' already exists. Pass --reset-password to rotate it.",
                file=sys.stderr,
            )
            sys.exit(1)

        admin = AdminUser(
            email=email,
            full_name=full_name,
            password_hash=hash_password(password),
            is_active=True,
        )
        db.add(admin)
        db.commit()
        print(f"Created admin user '{email}'.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Portfolio CMS local management CLI")
    sub = parser.add_subparsers(dest="command", required=True)

    p_init = sub.add_parser("init-db", help="Create database tables directly (dev/bootstrap helper)")
    p_init.set_defaults(func=cmd_init_db)

    p_seed = sub.add_parser("seed", help="Idempotently seed initial portfolio content")
    p_seed.set_defaults(func=cmd_seed)

    p_admin = sub.add_parser("create-admin", help="Create an admin account locally (no public signup)")
    p_admin.add_argument("--email", required=True, help="Admin email address")
    p_admin.add_argument("--name", default="Portfolio Admin", help="Admin display name")
    p_admin.add_argument("--reset-password", action="store_true", help="Update password if admin exists")
    p_admin.set_defaults(func=cmd_create_admin)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
