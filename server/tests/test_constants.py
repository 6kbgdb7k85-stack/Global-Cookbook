from constants import (
    DEFAULT_PAGE,
    DEFAULT_PER_PAGE,
    OPEN_ROUTES,
    USER_ENDPOINTS,
    USER_RESOURCES,
    ERROR_TYPES,
)
from models import Comment, Recipe


def test_route_constants_match_the_registered_user_resources():
    assert OPEN_ROUTES == ["login", "signup"]
    assert USER_ENDPOINTS == ["recipe", "comment"]
    assert USER_RESOURCES == {"recipe": Recipe, "comment": Comment}


def test_pagination_defaults_and_error_values():
    assert DEFAULT_PAGE == 1
    assert DEFAULT_PER_PAGE == 5
    assert ERROR_TYPES.ALERT_ERROR == "alert_error"
    assert ERROR_TYPES.FIELD_ERROR == "field_error"
    assert ERROR_TYPES.ERROR == "error"
