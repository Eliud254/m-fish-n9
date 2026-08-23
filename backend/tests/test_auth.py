import pytest
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from api.models import UserProfile


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def admin_user(db):
    user = User.objects.create_superuser('admin@mfish.com', 'admin@mfish.com', 'admin123')
    user.profile.role = UserProfile.ROLE_ADMIN
    user.profile.save()
    return user


@pytest.fixture
def customer_user(db):
    user = User.objects.create_user('cust@mfish.com', 'cust@mfish.com', 'cust123')
    user.profile.role = UserProfile.ROLE_CUSTOMER
    user.profile.save()
    return user


@pytest.mark.django_db
class TestAuthentication:

    def test_admin_login_success(self, api_client, admin_user):
        response = api_client.post('/api/auth/token/', {
            'email': 'admin@mfish.com',
            'password': 'admin123'
        }, format='json')
        assert response.status_code == 200
        data = response.json()
        assert data['success'] is True
        assert 'access' in data
        assert 'refresh' in data
        assert data['user']['email'] == 'admin@mfish.com'
        assert data['user']['role'] == 'ADMIN'

    def test_admin_login_wrong_password(self, api_client, admin_user):
        response = api_client.post('/api/auth/token/', {
            'email': 'admin@mfish.com',
            'password': 'wrongpassword'
        }, format='json')
        assert response.status_code == 401
        data = response.json()
        assert data['success'] is False
        assert 'error' in data
        assert data['error'] == 'Invalid credentials'

    def test_customer_cannot_login_at_admin_endpoint(self, api_client, customer_user):
        response = api_client.post('/api/auth/token/', {
            'email': 'cust@mfish.com',
            'password': 'cust123'
        }, format='json')
        assert response.status_code == 403
        data = response.json()
        assert data['success'] is False
        assert 'Admin access required' in data['error']

    def test_me_endpoint_authenticated(self, api_client, admin_user):
        login_res = api_client.post('/api/auth/token/', {
            'email': 'admin@mfish.com',
            'password': 'admin123'
        }, format='json')
        token = login_res.json()['access']

        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = api_client.get('/api/auth/me/')
        assert response.status_code == 200
        data = response.json()
        assert data['success'] is True
        assert data['user']['email'] == 'admin@mfish.com'

    def test_me_endpoint_unauthenticated(self, api_client):
        response = api_client.get('/api/auth/me/')
        assert response.status_code == 401
