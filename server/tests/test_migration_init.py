import importlib.util
from pathlib import Path


REVISION_PATH = (
    Path(__file__).resolve().parents[1]
    / "migrations"
    / "versions"
    / "8737665e852a_init.py"
)


def load_revision():
    spec = importlib.util.spec_from_file_location("initial_revision", REVISION_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_initial_revision_creates_tables_and_drops_them_in_reverse_order(monkeypatch):
    revision = load_revision()
    created = []
    dropped = []
    monkeypatch.setattr(revision.op, "f", lambda name: name)
    monkeypatch.setattr(revision.op, "create_table", lambda name, *args: created.append(name))
    monkeypatch.setattr(revision.op, "drop_table", lambda name: dropped.append(name))

    revision.upgrade()
    revision.downgrade()

    assert created == [
        "gcb_users",
        "gcb_recipes",
        "gcb_user_blocking",
        "gcb_comments",
        "gcb_favorite_recipes",
    ]
    assert dropped == [
        "gcb_favorite_recipes",
        "gcb_comments",
        "gcb_user_blocking",
        "gcb_recipes",
        "gcb_users",
    ]


def test_initial_revision_identifiers():
    revision = load_revision()

    assert revision.revision == "8737665e852a"
    assert revision.down_revision is None
