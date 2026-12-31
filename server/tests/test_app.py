from config import db
from flask_jwt_extended import create_access_token
from models import Comment, Recipe, User


def create_user(username="cook", email="cook@example.com"):
    user = User(username=username, email=email)
    user.password_hash = "Password123!"
    db.session.add(user)
    db.session.commit()
    return user


def auth_headers(user):
    return {
        "Authorization": f"Bearer {create_access_token(identity=str(user.id))}"
    }


def test_protected_route_rejects_anonymous_request(client):
    response = client.get("/gcb/me")

    assert response.status_code == 401
    assert response.json == {"msg": "Missing Authorization Header"}


def test_signup_and_check_session(client):
    signup = client.post(
        "/gcb/signup",
        json={
            "username": "new-cook",
            "email": "new@example.com",
            "password": "Password123!",
        },
    )

    assert signup.status_code == 200
    assert signup.json["user"]["username"] == "new-cook"
    assert "password" not in signup.json["user"]

    session = client.get(
        "/gcb/me",
        headers={"Authorization": f"Bearer {signup.json['token']}"},
    )

    assert session.status_code == 200
    assert session.json["email"] == "new@example.com"


def test_login_rejects_invalid_credentials(client):
    user = create_user()

    response = client.post(
        "/gcb/login", json={"email": user.email, "password": "incorrect"}
    )

    assert response.status_code == 401
    assert response.json == {"alert_error": "Invalid Email or Password"}


def test_recipe_crud_for_owner(client):
    user = create_user()
    headers = auth_headers(user)

    created = client.post(
        "/gcb/recipes",
        headers=headers,
        json={"name": "Soup", "description": "Warm and simple"},
    )

    assert created.status_code == 201
    recipe_id = created.json["id"]

    fetched = client.get(f"/gcb/recipes/{recipe_id}", headers=headers)
    assert fetched.status_code == 200
    assert fetched.json["name"] == "Soup"

    updated = client.patch(
        f"/gcb/recipes/{recipe_id}",
        headers=headers,
        json={"name": "Tomato soup"},
    )
    assert updated.status_code == 200
    assert updated.json["name"] == "Tomato soup"

    deleted = client.delete(f"/gcb/recipes/{recipe_id}", headers=headers)
    assert deleted.status_code == 204
    assert deleted.data == b""


def test_private_recipe_is_not_accessible_to_another_user(client):
    owner = create_user()
    other_user = create_user(username="visitor", email="visitor@example.com")
    recipe = Recipe(name="Private soup", private=True, user=owner)
    db.session.add(recipe)
    db.session.commit()

    response = client.get(
        f"/gcb/recipes/{recipe.id}", headers=auth_headers(other_user)
    )

    assert response.status_code == 403
    assert response.json == {
        "error": "Forbidden",
        "action": "render-access-denied",
    }


def test_comment_list_hides_comments_from_blocked_users(client):
    reader = create_user()
    blocked_user = create_user(username="blocked", email="blocked@example.com")
    recipe = Recipe(name="Public soup", user=reader)
    comment = Comment(text="A comment", user=blocked_user, recipe=recipe)
    reader.blocking.append(blocked_user)
    db.session.add_all([recipe, comment])
    db.session.commit()

    response = client.get(
        f"/gcb/recipes/{recipe.id}/comments", headers=auth_headers(reader)
    )

    assert response.status_code == 200
    assert response.json == []
