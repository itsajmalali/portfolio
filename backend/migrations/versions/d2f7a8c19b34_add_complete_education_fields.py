"""add complete education management fields

Revision ID: d2f7a8c19b34
Revises: c7f8b2e1a4d6
Create Date: 2026-12-25
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "d2f7a8c19b34"
down_revision: Union[str, Sequence[str], None] = "c7f8b2e1a4d6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("educations") as batch_op:
        batch_op.add_column(sa.Column("institution_location", sa.String(length=200), nullable=True))
        batch_op.add_column(sa.Column("study_mode", sa.String(length=60), nullable=True))
        batch_op.add_column(sa.Column("start_date", sa.Date(), nullable=True))
        batch_op.add_column(sa.Column("expected_graduation_date", sa.Date(), nullable=True))
        batch_op.add_column(sa.Column("actual_completion_date", sa.Date(), nullable=True))
        batch_op.alter_column("status_label", new_column_name="status")

    op.execute(
        "UPDATE educations SET status = 'Pursuing' "
        "WHERE status IS NULL OR lower(status) IN ('in progress', 'pursuing', 'current')"
    )
    op.execute(
        "UPDATE educations SET status = 'Completed' "
        "WHERE lower(status) = 'completed'"
    )
    op.execute(
        "UPDATE educations SET status = 'Discontinued' "
        "WHERE lower(status) IN ('discontinued', 'dropped', 'withdrawn')"
    )
    op.execute("UPDATE educations SET status = 'Pursuing' WHERE status NOT IN ('Pursuing', 'Completed', 'Discontinued')")

    with op.batch_alter_table("educations") as batch_op:
        batch_op.alter_column("status", existing_type=sa.String(length=60), nullable=False)
        batch_op.create_check_constraint(
            "ck_educations_status",
            "status IN ('Pursuing', 'Completed', 'Discontinued')",
        )


def downgrade() -> None:
    with op.batch_alter_table("educations") as batch_op:
        batch_op.drop_constraint("ck_educations_status", type_="check")
        batch_op.alter_column("status", new_column_name="status_label")
        batch_op.drop_column("actual_completion_date")
        batch_op.drop_column("expected_graduation_date")
        batch_op.drop_column("start_date")
        batch_op.drop_column("study_mode")
        batch_op.drop_column("institution_location")
