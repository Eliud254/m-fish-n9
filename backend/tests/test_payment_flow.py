import pytest
import json
from api.models import Order, PaymentTransaction


@pytest.fixture
def sample_order(db):
    return Order.objects.create(
        id='ORD-PAY-1',
        customer='Payment Tester',
        phone='254712345678',
        items=[{'name': 'Fish', 'quantity': 1, 'price': 500}],
        subtotal=500,
        delivery_fee=50,
        total=550,
        address='Nairobi',
    )


@pytest.mark.django_db
class TestPaymentFlow:

    def test_payment_initiation(self, client, sample_order):
        response = client.post('/api/payments/initiate/', data=json.dumps({
            'order_id': sample_order.id,
            'phone_number': '254712345678'
        }), content_type='application/json')
        
        assert response.status_code in (200, 400)
        sample_order.refresh_from_db()
        assert sample_order.payment_status in ('initiated', 'pending')

    def test_daraja_callback_success(self, client, sample_order):
        checkout_id = 'ws_CO_TEST_SUCCESS_1'
        txn = PaymentTransaction.objects.create(
            id='TXN-SUCC-1',
            order=sample_order,
            phone_number=sample_order.phone,
            amount=sample_order.total,
            status='initiated',
            checkout_request_id=checkout_id,
        )
        
        payload = {
            "Body": {
                "stkCallback": {
                    "MerchantRequestID": "MR-1",
                    "CheckoutRequestID": checkout_id,
                    "ResultCode": 0,
                    "ResultDesc": "Success",
                    "CallbackMetadata": {
                        "Item": [
                            {"Name": "Amount", "Value": 550.0},
                            {"Name": "MpesaReceiptNumber", "Value": "R123456789"},
                            {"Name": "TransactionDate", "Value": 20260822160000},
                            {"Name": "PhoneNumber", "Value": 254712345678}
                        ]
                    }
                }
            }
        }
        
        response = client.post('/api/payments/mpesa-callback/', data=json.dumps(payload), content_type='application/json')
        assert response.status_code == 200
        assert response.json()['ResultCode'] == 0
        
        sample_order.refresh_from_db()
        txn.refresh_from_db()
        
        assert sample_order.payment_status == 'completed'
        assert sample_order.status == Order.STATUS_CONFIRMED
        assert txn.status == 'completed'
        assert txn.mpesa_receipt_number == 'R123456789'

    def test_daraja_callback_duplicate_idempotency(self, client, sample_order):
        checkout_id = 'ws_CO_TEST_IDEM_1'
        txn = PaymentTransaction.objects.create(
            id='TXN-IDEM-1',
            order=sample_order,
            phone_number=sample_order.phone,
            amount=sample_order.total,
            status='completed',
            checkout_request_id=checkout_id,
        )
        
        payload = {
            "Body": {
                "stkCallback": {
                    "CheckoutRequestID": checkout_id,
                    "ResultCode": 0,
                    "ResultDesc": "Success"
                }
            }
        }
        
        response = client.post('/api/payments/mpesa-callback/', data=json.dumps(payload), content_type='application/json')
        assert response.status_code == 200
        assert "already processed" in response.json()['ResultDesc'].lower()

    def test_cancel_payment_endpoint(self, client, sample_order):
        response = client.post(f'/api/payments/cancel/{sample_order.id}/')
        assert response.status_code == 200
        sample_order.refresh_from_db()
        assert sample_order.status == Order.STATUS_CANCELLED
        assert sample_order.payment_status == 'cancelled'
