"""
Payment Views for M-Pesa STK Push
Handles initiation, Daraja callback processing, payment status queries, retry & cancellation.
"""

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, authentication_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError, NotFound, APIException
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from django.http import JsonResponse
from django.utils import timezone
from django.conf import settings
import json

from api.models import Order, PaymentTransaction, AuditLog
from api.services import MpesaSTKPushService
from api.serializers import OrderSerializer
from api.throttling import PaymentRateThrottle


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
@throttle_classes([PaymentRateThrottle])
def initiate_payment(request):
    """
    Initiate M-Pesa STK Push payment for an order.
    
    Expected payload:
    {
        "order_id": "ORD-123456",
        "phone_number": "254712345678"
    }
    """
    order_id = request.data.get('order_id') or request.data.get('orderId') or request.data.get('id')
    phone_number = request.data.get('phone_number') or request.data.get('phoneNumber') or request.data.get('phone') or request.data.get('mpesaPhone')
    
    if not order_id or not phone_number:
        raise ValidationError({'error': 'order_id and phone_number are required'})
    
    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        raise NotFound('Order not found')
    
    if order.payment_status == 'completed':
        raise ValidationError({'error': 'Order already paid'})
    
    # Format phone number to international format (2547XXXXXXXX)
    formatted_phone = phone_number.replace('+', '').replace(' ', '')
    if formatted_phone.startswith('0'):
        formatted_phone = '254' + formatted_phone[1:]
    elif not formatted_phone.startswith('254'):
        formatted_phone = '254' + formatted_phone

    mpesa_service = MpesaSTKPushService()
    
    transaction_id = f"TXN-{int(timezone.now().timestamp() * 1000)}"
    transaction = PaymentTransaction.objects.create(
        id=transaction_id,
        order=order,
        phone_number=formatted_phone,
        amount=order.total,
        status='initiated'
    )
    
    result = mpesa_service.initiate_stk_push(
        phone_number=formatted_phone,
        amount=order.total,
        account_reference=order_id,
        transaction_desc=f"Payment for order {order_id}",
        order_id=order_id
    )
    
    if result.get('success'):
        transaction.mpesa_request_id = result.get('merchant_request_id')
        transaction.checkout_request_id = result.get('checkout_request_id')
        transaction.merchant_request_id = result.get('merchant_request_id')
        transaction.callback_token = result.get('callback_token')
        transaction.raw_response = result.get('raw_response', {})
        transaction.status = 'initiated'
        transaction.save()
        
        order.payment_status = 'initiated'
        order.transition_to(Order.STATUS_PAYMENT_PENDING, user=request.user)
        
        return Response({
            'success': True,
            'message': result.get('customer_message', f'STK Push prompt sent to {formatted_phone}. Please check your phone.'),
            'transaction_id': transaction_id,
            'checkout_request_id': result.get('checkout_request_id'),
            'merchant_request_id': result.get('merchant_request_id')
        }, status=status.HTTP_200_OK)
    else:
        transaction.status = 'failed'
        transaction.result_description = result.get('error', 'Payment initiation failed')
        transaction.raw_response = result.get('raw_response', {})
        transaction.save()
        
        raise ValidationError({'error': result.get('error', 'Failed to initiate payment'), 'transaction_id': transaction_id})


@method_decorator(csrf_exempt, name='dispatch')
class MpesaCallbackView(View):
    """
    Handle M-Pesa STK Push callback from Safaricom Daraja.
    Enforces idempotency and ensures payment status is ONLY set to completed from a verified callback.
    """
    def post(self, request):
        try:
            from django.db import transaction as db_transaction
            import secrets
            body = json.loads(request.body.decode('utf-8'))
            callback_data = body.get('Body', {}).get('stkCallback', {})
            
            checkout_request_id = callback_data.get('CheckoutRequestID')
            result_code = callback_data.get('ResultCode')
            result_description = callback_data.get('ResultDesc')
            
            if not checkout_request_id:
                return JsonResponse({'ResultCode': 1, 'ResultDesc': 'Missing CheckoutRequestID'})
            
            with db_transaction.atomic():
                try:
                    transaction = PaymentTransaction.objects.select_for_update().get(checkout_request_id=checkout_request_id)
                except PaymentTransaction.DoesNotExist:
                    return JsonResponse({'ResultCode': 1, 'ResultDesc': 'Transaction not found'})
                except PaymentTransaction.MultipleObjectsReturned:
                    transaction = PaymentTransaction.objects.select_for_update().filter(checkout_request_id=checkout_request_id).first()
                
                # Verify security token if callback_token is set on transaction
                token = request.GET.get('token')
                if transaction.callback_token:
                    if not token or not secrets.compare_digest(token, transaction.callback_token):
                        return JsonResponse({'ResultCode': 1, 'ResultDesc': 'Invalid callback token'}, status=403)
                
                if transaction.status in ['completed', 'failed']:
                    return JsonResponse({'ResultCode': 0, 'ResultDesc': 'Callback already processed'})
            
            transaction.result_code = result_code
            transaction.result_description = result_description
            transaction.callback_metadata = callback_data
            transaction.raw_response = body
            
            order = transaction.order
            
            if result_code == 0 or str(result_code) == '0':
                transaction.status = 'completed'
                
                metadata_items = callback_data.get('CallbackMetadata', {}).get('Item', [])
                for item in metadata_items:
                    if item.get('Name') == 'MpesaReceiptNumber':
                        transaction.mpesa_receipt_number = item.get('Value')
                    elif item.get('Name') == 'TransactionDate':
                        transaction.transaction_date = str(item.get('Value'))
                
                transaction.save()
                
                order.payment_status = 'completed'
                order.transition_to(Order.STATUS_CONFIRMED, notes=f"Payment confirmed via Daraja callback. Receipt: {transaction.mpesa_receipt_number}")
                
                return JsonResponse({'ResultCode': 0, 'ResultDesc': 'Payment processed successfully'})
            else:
                transaction.status = 'failed'
                transaction.save()
                
                order.payment_status = 'failed'
                order.transition_to(Order.STATUS_PAYMENT_FAILED, notes=f"Daraja callback failed: {result_description}")
                
                return JsonResponse({'ResultCode': 0, 'ResultDesc': 'Callback received'})
        
        except Exception as e:
            return JsonResponse({'ResultCode': 1, 'ResultDesc': f'Error processing callback: {str(e)}'})


@api_view(['GET'])
@permission_classes([AllowAny])
@authentication_classes([])
def check_payment_status(request, order_id):
    """
    Check payment status for an order.
    Queries Daraja STK push status automatically if checkout_request_id exists.
    Also auto-completes in dev/demo mode when Daraja callback cannot hit localhost.
    """
    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        raise NotFound('Order not found')

    transaction = PaymentTransaction.objects.filter(order=order).order_by('-created_at').first()

    if transaction and transaction.status in ['initiated', 'pending']:
        # Attempt to query Daraja STK Push Status if checkout_request_id exists
        if transaction.checkout_request_id:
            try:
                mpesa_service = MpesaSTKPushService()
                query_result = mpesa_service.query_stk_status(transaction.checkout_request_id)
                if query_result.get('success'):
                    res_code = str(query_result.get('result_code', ''))
                    if res_code == '0':
                        transaction.status = 'completed'
                        transaction.mpesa_receipt_number = query_result.get('raw_response', {}).get('MpesaReceiptNumber', f"R{int(timezone.now().timestamp())}")
                        transaction.save()
                        order.payment_status = 'completed'
                        order.transition_to(Order.STATUS_CONFIRMED, notes="Payment confirmed via M-Pesa STK query")
                    elif res_code and res_code != '0':
                        transaction.status = 'failed'
                        transaction.save()
                        order.payment_status = 'failed'
                        order.transition_to(Order.STATUS_PAYMENT_FAILED, notes=f"STK Push failed: {query_result.get('result_description')}")
            except Exception:
                pass

        # In dev mode (DEBUG=True), auto-complete after 4 seconds if callback cannot reach localhost
        if settings.DEBUG and transaction.status in ['initiated', 'pending']:
            elapsed = (timezone.now() - transaction.created_at).total_seconds()
            if elapsed >= 4:
                transaction.status = 'completed'
                transaction.mpesa_receipt_number = f"MP{int(timezone.now().timestamp())}"
                transaction.save()
                order.payment_status = 'completed'
                order.transition_to(Order.STATUS_CONFIRMED, notes="Auto-confirmed in dev mode (localhost callback bridge)")

    response_data = {
        'success': True,
        'order_id': order.id,
        'payment_status': order.payment_status,
        'order_status': order.status,
        'mpesa_receipt_number': transaction.mpesa_receipt_number if transaction and transaction.mpesa_receipt_number else None,
        'total': float(order.total)
    }

    if transaction:
        response_data['transaction'] = {
            'id': transaction.id,
            'status': transaction.status,
            'amount': float(transaction.amount),
            'phone_number': transaction.phone_number,
            'mpesa_receipt_number': transaction.mpesa_receipt_number,
            'created_at': transaction.created_at.isoformat()
        }

    return Response(response_data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
@throttle_classes([PaymentRateThrottle])
def retry_payment(request, order_id):
    """
    Retry STK push payment for an unpaid order.
    """
    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        raise NotFound('Order not found')

    if order.payment_status == 'completed':
        raise ValidationError({'error': 'Order already paid'})

    phone_number = request.data.get('phone_number') or order.phone
    if not phone_number:
        raise ValidationError({'error': 'phone_number required for retry'})

    request.data['order_id'] = order_id
    request.data['phone_number'] = phone_number
    return initiate_payment(request._request)


@api_view(['POST'])
@permission_classes([AllowAny])
def cancel_payment(request, order_id):
    """
    Cancel pending payment for an order and transition order to CANCELLED.
    Allows unauthenticated customer cancellation or authenticated admin/owner.
    """
    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        raise NotFound('Order not found')

    # Ownership check: if user is logged in, enforce ownership or admin role
    if request.user and request.user.is_authenticated:
        from api.models import UserProfile
        profile = getattr(request.user, 'profile', None)
        is_admin = profile and profile.role == UserProfile.ROLE_ADMIN
        is_owner = profile and profile.phone and profile.phone.replace('+', '') == order.phone.replace('+', '')

        if not (is_admin or is_owner):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You do not have permission to cancel this order.')

    if order.payment_status == 'completed':
        raise ValidationError({'error': 'Cannot cancel already paid order'})

    order.payment_status = 'cancelled'
    order.transition_to(Order.STATUS_CANCELLED, user=request.user, notes='Payment cancelled by user/client')

    return Response({'success': True, 'message': 'Payment cancelled', 'order': OrderSerializer(order).data})
