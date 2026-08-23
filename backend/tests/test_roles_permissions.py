import pytest
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from api.models import UserProfile, Kitchen, KitchenStaff, Rider


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def kitchen_staff_user(db):
    user = User.objects.create_user('kitchen@mfish.com', 'kitchen@mfish.com', 'kitchen123')
    user.profile.role = UserProfile.ROLE_KITCHEN_STAFF
    user.profile.save()
    k = Kitchen.objects.create(name='Test Kitchen', address='CBD')
    KitchenStaff.objects.create(profile=user.profile, kitchen=k)
    return user


@pytest.fixture
def rider_user(db):
    user = User.objects.create_user('rider@mfish.com', 'rider@mfish.com', 'rider123')
    user.profile.role = UserProfile.ROLE_RIDER
    user.profile.save()
    Rider.objects.create(profile=user.profile)
    return user


@pytest.mark.django_db
class TestRolesPermissions:

    def test_kitchen_staff_access_kitchen_queue(self, api_client, kitchen_staff_user):
        res = api_client.post('/api/auth/staff-token/', {'email': 'kitchen@mfish.com', 'password': 'kitchen123'}, format='json')
        token = res.json()['access']
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        response = api_client.get('/api/kitchens/queue/')
        assert response.status_code == 200

    def test_rider_blocked_from_kitchen_queue(self, api_client, rider_user):
        res = api_client.post('/api/auth/staff-token/', {'email': 'rider@mfish.com', 'password': 'rider123'}, format='json')
        token = res.json()['access']
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        response = api_client.get('/api/kitchens/queue/')
        assert response.status_code == 403

    def test_rider_access_available_deliveries(self, api_client, rider_user):
        res = api_client.post('/api/auth/staff-token/', {'email': 'rider@mfish.com', 'password': 'rider123'}, format='json')
        token = res.json()['access']
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        response = api_client.get('/api/riders/available_deliveries/')
        assert response.status_code == 200

    def test_unauthenticated_blocked_from_analytics(self, api_client):
        response = api_client.get('/api/analytics/stats/')
        assert response.status_code == 401
