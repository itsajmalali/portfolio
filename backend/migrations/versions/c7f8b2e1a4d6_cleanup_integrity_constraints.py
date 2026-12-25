"""add publish status, ordering, and active resume constraints

Revision ID: c7f8b2e1a4d6
Revises: 8cdc63c02962
Create Date: 2026-12-25
"""
from typing import Sequence, Union

from alembic import op


revision: str = "c7f8b2e1a4d6"
down_revision: Union[str, Sequence[str], None] = "8cdc63c02962"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


PUBLISH_TABLES = (
    "hero_content",
    "about_content",
    "social_links",
    "projects",
    "skill_categories",
    "skills",
    "experiences",
    "educations",
    "certifications",
)


def upgrade() -> None:
    for table in PUBLISH_TABLES:
        with op.batch_alter_table(table) as batch_op:
            batch_op.create_check_constraint(
                f"ck_{table}_publish_status",
                "publish_status IN ('draft', 'published')",
            )

    for table in (
        "social_links",
        "projects",
        "project_technologies",
        "project_images",
        "project_metrics",
        "skill_categories",
        "skills",
        "experiences",
        "educations",
        "certifications",
    ):
        with op.batch_alter_table(table) as batch_op:
            batch_op.create_check_constraint(
                f"ck_{table}_display_order_nonnegative",
                "display_order >= 0",
            )

    with op.batch_alter_table("project_technologies") as batch_op:
        batch_op.create_unique_constraint(
            "uq_project_technologies_project_name",
            ["project_id", "name"],
        )
    op.create_index(
        "ix_projects_published_featured_order",
        "projects",
        ["publish_status", "is_featured", "display_order"],
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_resume_versions_single_active "
        "ON resume_versions(is_active) WHERE is_active = true"
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS uq_resume_versions_single_active")
    op.drop_index("ix_projects_published_featured_order", table_name="projects")
    with op.batch_alter_table("project_technologies") as batch_op:
        batch_op.drop_constraint(
            "uq_project_technologies_project_name",
            type_="unique",
        )

    for table in (
        "social_links",
        "projects",
        "project_technologies",
        "project_images",
        "project_metrics",
        "skill_categories",
        "skills",
        "experiences",
        "educations",
        "certifications",
    ):
        with op.batch_alter_table(table) as batch_op:
            batch_op.drop_constraint(
                f"ck_{table}_display_order_nonnegative",
                type_="check",
            )

    for table in PUBLISH_TABLES:
        with op.batch_alter_table(table) as batch_op:
            batch_op.drop_constraint(
                f"ck_{table}_publish_status",
                type_="check",
            )
