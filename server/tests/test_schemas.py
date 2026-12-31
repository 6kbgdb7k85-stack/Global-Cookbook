import pytest
from marshmallow import ValidationError

from schemas import CommentSchema, RecipeSchema, UserSchema


def test_user_schema_loads_password_and_defaults_privacy(app):
    result = UserSchema().load(
        {
            "username": "cook",
            "email": "cook@example.com",
            "password": "Password123!",
        }
    )

    assert result["password"] == "Password123!"
    assert result["recipe_default_private"] is False


@pytest.mark.parametrize(
    "password",
    [
        "short1!",
        "password123!",
        "PasswordOnly!",
        "Password123",
        "Password123 ",
    ],
)
def test_user_schema_rejects_passwords_that_violate_policy(app, password):
    with pytest.raises(ValidationError):
        UserSchema().load(
            {
                "username": "cook",
                "email": "cook@example.com",
                "password": password,
            }
        )


def test_recipe_and_comment_schemas_require_nonempty_text(app):
    with pytest.raises(ValidationError):
        RecipeSchema().load({"name": ""})

    with pytest.raises(ValidationError):
        CommentSchema().load({"text": ""})


def test_schema_dump_does_not_expose_password_hash(app):
    from models import User

    user = User(username="cook", email="cook@example.com")
    user.password_hash = "Password123!"

    dumped = UserSchema().dump(user)

    assert "_password_hash" not in dumped
    assert "password" not in dumped
