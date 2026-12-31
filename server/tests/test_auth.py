def test_login_requires_email_and_password(client):
    response = client.post("/gcb/login", json={})

    assert response.status_code == 422
    assert response.json == {
        "field_error": {
            "email": ["Email is required"],
            "password": ["Password is required"],
        }
    }
