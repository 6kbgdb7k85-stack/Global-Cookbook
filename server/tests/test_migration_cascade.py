import importlib.util
from pathlib import Path
from unittest.mock import MagicMock


REVISION_PATH = (
    Path(__file__).resolve().parents[1]
    / "migrations"
    / "versions"
    / "9749f355de97_cascade_rules_updated.py"
)


def load_revision():
    spec = importlib.util.spec_from_file_location("cascade_revision", REVISION_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_cascade_revision_toggles_comment_foreign_key_nullability(monkeypatch):
    revision = load_revision()
    batch_operation = MagicMock()
    batch_context = MagicMock()
    batch_context.__enter__.return_value = batch_operation
    monkeypatch.setattr(
        revision.op, "batch_alter_table", lambda table, schema=None: batch_context
    )

    revision.upgrade()
    revision.downgrade()

    calls = batch_operation.alter_column.call_args_list
    assert [item.args[0] for item in calls] == [
        "recipe_id",
        "user_id",
        "user_id",
        "recipe_id",
    ]
    assert [item.kwargs["nullable"] for item in calls] == [
        False,
        False,
        True,
        True,
    ]
    assert all(
        isinstance(item.kwargs["existing_type"], revision.sa.INTEGER)
        for item in calls
    )


def test_cascade_revision_identifiers():
    revision = load_revision()

    assert revision.revision == "9749f355de97"
    assert revision.down_revision == "8737665e852a"
