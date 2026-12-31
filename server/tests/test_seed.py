import importlib

from config import db
from models import Comment, Recipe, User


def test_seed_populates_demo_records_in_the_test_database(app):
    db.drop_all()
    importlib.import_module("seed")

    demo_user = User.query.filter_by(username="demo").one()
    demo_recipe = Recipe.query.filter_by(name="Discount Fried Rice").one()
    demo_comment = Comment.query.filter_by(
        text="I tried to be funny with the name."
    ).one()

    assert demo_recipe.user == demo_user
    assert demo_comment.user == demo_user
    assert demo_comment.recipe == demo_recipe
    assert User.query.count() == 1
    assert Recipe.query.count() == 1
    assert Comment.query.count() == 1
