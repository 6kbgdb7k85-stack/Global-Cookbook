import importlib.util
import logging.config
from contextlib import nullcontext
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock

import alembic

from config import db


ENV_PATH = Path(__file__).resolve().parents[1] / "migrations" / "env.py"


def test_environment_exposes_database_helpers_and_runs_offline_config(
    app, monkeypatch
):
    fake_context = SimpleNamespace(
        config=SimpleNamespace(
            config_file_name=None,
            set_main_option=Mock(),
            get_main_option=Mock(return_value="sqlite://"),
            cmd_opts=SimpleNamespace(autogenerate=False),
        ),
        is_offline_mode=Mock(return_value=True),
        configure=Mock(),
        begin_transaction=Mock(return_value=nullcontext()),
        run_migrations=Mock(),
    )
    monkeypatch.setattr(alembic, "context", fake_context)
    monkeypatch.setattr(logging.config, "fileConfig", lambda _: None)

    spec = importlib.util.spec_from_file_location("isolated_migration_env", ENV_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)

    assert module.get_engine() is db.engine
    assert module.get_metadata() is db.metadata
    assert module.get_engine_url() == str(db.engine.url)
    fake_context.config.set_main_option.assert_called_once_with(
        "sqlalchemy.url", str(db.engine.url)
    )
    fake_context.configure.assert_called_once()
    fake_context.begin_transaction.assert_called_once()
    fake_context.run_migrations.assert_called_once()
