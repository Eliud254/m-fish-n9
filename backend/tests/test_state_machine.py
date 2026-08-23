import pytest
from rest_framework.exceptions import ValidationError
from api.models import Order, AuditLog


@pytest.fixture
def order(db):
    return Order.objects.create(
        id='ORD-STATE-1',
        customer='State Test Customer',
        phone='254700112233',
        items=[{'name': 'Fish', 'quantity': 1, 'price': 400}],
        subtotal=400,
        delivery_fee=50,
        total=450,
        address='Nairobi',
    )


@pytest.mark.django_db
class TestOrderStateMachine:

    def test_valid_lifecycle_transitions(self, order):
        assert order.status == Order.STATUS_PENDING
        
        order.transition_to(Order.STATUS_CONFIRMED)
        assert order.status == Order.STATUS_CONFIRMED
        
        order.transition_to(Order.STATUS_ACCEPTED)
        assert order.status == Order.STATUS_ACCEPTED
        
        order.transition_to(Order.STATUS_PREPARING)
        assert order.status == Order.STATUS_PREPARING
        
        order.transition_to(Order.STATUS_READY_FOR_PICKUP)
        assert order.status == Order.STATUS_READY_FOR_PICKUP
        
        order.transition_to(Order.STATUS_RIDER_ASSIGNED)
        assert order.status == Order.STATUS_RIDER_ASSIGNED
        
        order.transition_to(Order.STATUS_OUT_FOR_DELIVERY)
        assert order.status == Order.STATUS_OUT_FOR_DELIVERY
        
        order.transition_to(Order.STATUS_DELIVERED)
        assert order.status == Order.STATUS_DELIVERED

    def test_invalid_transition_blocked(self, order):
        assert order.status == Order.STATUS_PENDING
        with pytest.raises(ValidationError):
            order.transition_to(Order.STATUS_DELIVERED)

    def test_transition_creates_audit_log(self, order):
        order.transition_to(Order.STATUS_CONFIRMED)
        audit_entry = AuditLog.objects.filter(resource_type='Order', resource_id='ORD-STATE-1').first()
        assert audit_entry is not None
        assert audit_entry.before['status'] == 'pending'
        assert audit_entry.after['status'] == 'confirmed'
