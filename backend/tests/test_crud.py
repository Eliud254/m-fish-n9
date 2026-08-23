import pytest
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from api.models import Product, Order, Customer, AuditLog, UserProfile, Kitchen


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def admin_token(db, api_client):
    user = User.objects.create_superuser('admin@mfish.com', 'admin@mfish.com', 'admin123')
    user.profile.role = UserProfile.ROLE_ADMIN
    user.profile.save()
    res = api_client.post('/api/auth/token/', {'email': 'admin@mfish.com', 'password': 'admin123'}, format='json')
    return res.json()['access']


@pytest.fixture
def default_kitchen(db):
    return Kitchen.objects.create(name='Nairobi Central', address='CBD', is_active=True)


@pytest.mark.django_db
class TestCRUDOperations:

    def test_public_product_list(self, api_client):
        Product.objects.create(id='prod-1', name='Tilapia Fry', description='Crispy tilapia', price=450, stock=10)
        response = api_client.get('/api/products/')
        assert response.status_code == 200
        data = response.json()
        results = data.get('results', data) if isinstance(data, dict) else data
        assert len(results) == 1
        assert results[0]['name'] == 'Tilapia Fry'

    def test_product_create_requires_admin(self, api_client):
        response = api_client.post('/api/products/', {
            'name': 'Unauthorized Fish', 'description': 'Test', 'price': 300, 'category': 'fried-fish', 'stock': 5
        }, format='json')
        assert response.status_code == 401

    def test_product_create_admin_success(self, api_client, admin_token):
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
        response = api_client.post('/api/products/', {
            'name': 'Nile Perch', 'description': 'Fresh Nile Perch', 'price': 600, 'category': 'fried-fish', 'stock': 15
        }, format='json')
        assert response.status_code == 201
        data = response.json()
        assert data['name'] == 'Nile Perch'

    def test_product_price_change_audit_log(self, api_client, admin_token):
        p = Product.objects.create(id='prod-audit', name='Audit Fish', price=500, stock=5)
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
        response = api_client.patch(f'/api/products/{p.id}/', {'price': 550}, format='json')
        assert response.status_code == 200
        
        audit_log = AuditLog.objects.filter(resource_type='Product', resource_id='prod-audit', action=AuditLog.ACTION_PRICE_CHANGE).first()
        assert audit_log is not None
        assert float(audit_log.before['price']) == 500.0
        assert float(audit_log.after['price']) == 550.0

    def test_customer_order_creation_public(self, api_client, default_kitchen):
        response = api_client.post('/api/orders/', {
            'customer': 'Jane Customer',
            'phone': '254711999888',
            'email': 'jane@example.com',
            'items': [{'name': 'Tilapia Fry', 'quantity': 2, 'price': 450}],
            'subtotal': 900,
            'delivery_fee': 50,
            'total': 950,
            'address': 'Kilimani'
        }, format='json')
        assert response.status_code == 201
        data = response.json()
        assert data['status'] == 'pending'
        assert data['assigned_kitchen_name'] == 'Nairobi Central'
        
        customer = Customer.objects.filter(phone='254711999888').first()
        assert customer is not None
        assert customer.name == 'Jane Customer'
