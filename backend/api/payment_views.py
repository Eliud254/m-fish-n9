"""
Payment Views for M-Pesa STK Push
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from django.http import JsonResponse
from django.utils import timezone
import json
import uuid

from .models import Order, PaymentTransaction
from .services import MpesaSTKPushService
from .serializers import OrderSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def initiate_payment(request):
    """
    Initiate M-Pesa STK Push payment
    
    Expected payload:
    {
        "order_id": "ORD-123456",
        "phone_number": "254712345678"
    }
    """
    try:
        order_id = request.data.get('order_id')
        phone_number = request.data.get('phone_number')
        
        if not order_id or not phone_number:
            return Response(
                {'error': 'order_id and phone_number are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get order
        try:
            order = Order.objects.get(id=order_id)
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check if order already has a completed payment
        if order.payment_status == 'completed':
            return Response(
                {'error': 'Order already paid'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Initialize M-Pesa service
        mpesa_service = MpesaSTKPushService()
        
        # Create payment transaction
        transaction_id = f"TXN-{int(timezone.now().timestamp() * 1000)}"
        transaction = PaymentTransaction.objects.create(
            id=transaction_id,
            order=order,
            phone_number=phone_number,
            amount=order.total,
            status='initiated'
        )
        
        # Initiate STK Push
        result = mpesa_service.initiate_stk_push(
            phone_number=phone_number,
            amount=order.total,
            account_reference=order_id,
            transaction_desc=f"Payment for order {order_id}",
            order_id=order_id
        )
        
        if result['success']:
            # Update transaction with M-Pesa response
            transaction.mpesa_request_id = result.get('merchant_request_id')
            transaction.checkout_request_id = result.get('checkout_request_id')
            transaction.merchant_request_id = result.get('merchant_request_id')
            transaction.raw_response = result.get('raw_response')
            transaction.status = 'initiated'
            transaction.save()
            
            # Update order payment status
            order.payment_status = 'initiated'
            order.save()
            
            return Response({
                'success': True,
                'message': result.get('customer_message', 'Payment request sent. Please check your phone.'),
                'transaction_id': transaction_id,
                'checkout_request_id': result.get('checkout_request_id'),
                'merchant_request_id': result.get('merchant_request_id')
            }, status=status.HTTP_200_OK)
        else:
            # Update transaction with error
            transaction.status = 'failed'
            transaction.result_description = result.get('error', 'Payment initiation failed')
            transaction.raw_response = result.get('raw_response', {})
            transaction.save()
            
            return Response({
                'success': False,
                'error': result.get('error', 'Failed to initiate payment'),
                'transaction_id': transaction_id
            }, status=status.HTTP_400_BAD_REQUEST)
    
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@method_decorator(csrf_exempt, name='dispatch')
class MpesaCallbackView(View):
    """
    Handle M-Pesa STK Push callback
    """
    def post(self, request):
        try:
            # Parse callback data
            body = json.loads(request.body.decode('utf-8'))
            
            # Extract callback metadata
            callback_metadata = body.get('Body', {}).get('stkCallback', {})
            
            # Get transaction details
            merchant_request_id = callback_metadata.get('MerchantRequestID')
            checkout_request_id = callback_metadata.get('CheckoutRequestID')
            result_code = callback_metadata.get('ResultCode')
            result_description = callback_metadata.get('ResultDesc')
            
            # Find transaction
            try:
                transaction = PaymentTransaction.objects.get(
                    checkout_request_id=checkout_request_id
                )
            except PaymentTransaction.DoesNotExist:
                return JsonResponse({
                    'ResultCode': 1,
                    'ResultDesc': 'Transaction not found'
                })
            
            # Update transaction with callback data
            transaction.result_code = result_code
            transaction.result_description = result_description
            transaction.callback_metadata = callback_metadata
            transaction.raw_response = body
            
            # Process result
            if result_code == 0:
                # Payment successful
                transaction.status = 'completed'
                
                # Extract receipt number and transaction date from metadata
                metadata_items = callback_metadata.get('CallbackMetadata', {}).get('Item', [])
                for item in metadata_items:
                    if item.get('Name') == 'MpesaReceiptNumber':
                        transaction.mpesa_receipt_number = item.get('Value')
                    elif item.get('Name') == 'TransactionDate':
                        transaction.transaction_date = item.get('Value')
                
                transaction.save()
                
                # Update order
                order = transaction.order
                order.payment_status = 'completed'
                if order.status == 'pending':
                    order.status = 'processing'
                order.save()
                
                return JsonResponse({
                    'ResultCode': 0,
                    'ResultDesc': 'Payment processed successfully'
                })
            else:
                # Payment failed
                transaction.status = 'failed'
                transaction.save()
                
                # Update order
                order = transaction.order
                order.payment_status = 'failed'
                order.save()
                
                return JsonResponse({
                    'ResultCode': 0,
                    'ResultDesc': 'Callback received'
                })
        
        except Exception as e:
            return JsonResponse({
                'ResultCode': 1,
                'ResultDesc': f'Error processing callback: {str(e)}'
            })


@api_view(['GET'])
@permission_classes([AllowAny])
def check_payment_status(request, order_id):
    """
    Check payment status for an order
    """
    try:
        order = Order.objects.get(id=order_id)
        
        # Get latest transaction
        transaction = PaymentTransaction.objects.filter(
            order=order
        ).order_by('-created_at').first()
        
        response_data = {
            'order_id': order.id,
            'payment_status': order.payment_status,
            'order_status': order.status,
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
    
    except Order.DoesNotExist:
        return Response(
            {'error': 'Order not found'},
            status=status.HTTP_404_NOT_FOUND
        )
