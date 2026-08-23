import pytest
from django.core.cache import cache


@pytest.fixture(autouse=True)
def clear_django_cache():
    """Flushes the Django cache before every test to ensure rate limits do not bleed across tests."""
    cache.clear()
