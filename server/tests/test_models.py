import pytest

from config import db
from models import Comment, Recipe, User


def test_model_table_names_follow_the_global_prefix():
    assert User.__tablename__ == "gcb_users"
    assert Recipe.__tablename__ == "gcb_recipes"
    assert Comment.__tablename__ == "gcb_comments"


def test_password_hash_is_write_only_and_authenticates():
    user = User(username="cook", email="cook@example.com")
    user.password_hash = "Password123!"

    with pytest.raises(AttributeError, match="may not be viewed"):
        _ = user.password_hash

    assert user.authenticate("Password123!")
    assert not user.authenticate("wrong-password")


def test_deleting_recipe_cascades_to_its_comments(app):
    user = User(username="cook", email="cook@example.com")
    recipe = Recipe(name="Soup", user=user)
    comment = Comment(text="Tasty", user=user, recipe=recipe)
    db.session.add_all([user, recipe, comment])
    db.session.commit()
    comment_id = comment.id

    db.session.delete(recipe)
    db.session.commit()

    assert db.session.get(Comment, comment_id) is None
