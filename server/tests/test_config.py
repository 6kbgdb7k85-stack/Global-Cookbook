import importlib.util
from pathlib import Path


CONFIG_PATH = Path(__file__).resolve().parents[1] / "config.py"


def load_config_module():
    spec = importlib.util.spec_from_file_location("isolated_config", CONFIG_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_postgres_url_and_jwt_environment_are_applied(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgres://cook:secret@db.example/app")
    monkeypatch.setenv("JWT_SECRET_KEY", "test-secret")

    module = load_config_module()

    assert (
        module.app.config["SQLALCHEMY_DATABASE_URI"]
        == "postgresql://cook:secret@db.example/app"
    )
    assert module.app.config["JWT_SECRET_KEY"] == "test-secret"


def test_local_sqlite_url_is_used_without_database_environment(monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)

    module = load_config_module()

    assert (
        module.app.config["SQLALCHEMY_DATABASE_URI"]
        == "sqlite:///local_development.db"
    )
