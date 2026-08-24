from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Q, Sum, Count
from django.utils import timezone
from datetime import datetime, timedelta
import os
import uuid
from api.models import (
    Product, Order, Customer, UserProfile, Kitchen, KitchenStaff,
    Rider, RiderLocation, Delivery, DeliveryZone, InventoryItem, InventoryTransaction, AuditLog,
    Promotion, RiderPayout, PaymentTransaction, LoyaltyAccount, SupportTicket
)
from api.serializers import (
    ProductSerializer, OrderSerializer, CustomerSerializer,
    KitchenSerializer, RiderSerializer, RiderLocationSerializer, DeliverySerializer,
    PromotionSerializer, RiderPayoutSerializer, PaymentTransactionSerializer, AuditLogSerializer,
    LoyaltyAccountSerializer, SupportTicketSerializer
)
from api.permissions import IsAdmin, IsAdminOrReadOnly, IsKitchenStaff, IsRider




def _get_rider_for_request(request):
    """Return the Rider linked to the authenticated user, or None."""
    profile = getattr(request.user, 'profile', None) if request.user and request.user.is_authenticated else None
    return getattr(profile, 'rider_profile', None) if profile else None

class ProductViewSet(viewsets.ModelViewSet):
    """
    Products resource.
    - GET (list/retrieve): public — customers browse the menu.
    - POST/PUT/PATCH/DELETE: admin only — only admins manage the catalogue.
    """
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    lookup_field = 'id'

    def get_permissions(self):
        """
        Read actions are public; write actions require ADMIN.
        IsAdminOrReadOnly allows GET/HEAD/OPTIONS for anyone and
        restricts POST/PUT/PATCH/DELETE to role=ADMIN.
        """
        return [IsAdminOrReadOnly()]

    def get_queryset(self):
        queryset = Product.objects.all()
        category = self.request.query_params.get('category', None)
        search = self.request.query_params.get('search', None)

        if category and category != 'all':
            queryset = queryset.filter(category=category)

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )

        return queryset

    def create(self, request, *args, **kwargs):
        """Handle product creation with optional image file upload"""
        try:
            # Handle FormData (file upload) or JSON
            if request.FILES:
                data = {}
                # Extract form fields from request.POST (FormData)
                data['name'] = request.POST.get('name', '')
                data['description'] = request.POST.get('description', '')
                data['price'] = request.POST.get('price', '0')
                data['category'] = request.POST.get('category', '')
                data['stock'] = request.POST.get('stock', '0')
                data['popular'] = request.POST.get('popular', 'false').lower() == 'true'
                
                # Handle image file upload
                if 'image_file' in request.FILES:
                    image_file = request.FILES['image_file']
                    # Generate unique filename
                    file_ext = os.path.splitext(image_file.name)[1]
                    filename = f"products/{uuid.uuid4()}{file_ext}"
                    
                    # Save file to media directory
                    from django.conf import settings
                    media_path = os.path.join(settings.MEDIA_ROOT, filename)
                    os.makedirs(os.path.dirname(media_path), exist_ok=True)
                    
                    with open(media_path, 'wb+') as destination:
                        for chunk in image_file.chunks():
                            destination.write(chunk)
                    
                    # Set image URL to the uploaded file path
                    data['image'] = f"/media/{filename}"
                else:
                    data['image'] = ''
            else:
                # Handle JSON data
                data = request.data.copy()
            
            # Generate product ID if not provided
            if 'id' not in data or not data.get('id'):
                data['id'] = f"{data.get('category', 'product')}-{int(timezone.now().timestamp() * 1000)}"
            
            serializer = self.get_serializer(data=data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
        except Exception as e:
            import traceback
            traceback.print_exc()
            err_msg = str(getattr(e, 'detail', e))
            return Response(
                {'error': err_msg, 'detail': err_msg},
                status=status.HTTP_400_BAD_REQUEST
            )

    def update(self, request, *args, **kwargs):
        """Handle product update with optional image file upload"""
        try:
            partial = kwargs.pop('partial', False)
            instance = self.get_object()
            
            # Handle FormData (file upload) or JSON
            if request.FILES:
                data = {}
                # Extract form fields from request.POST (FormData)
                data['name'] = request.POST.get('name', instance.name)
                data['description'] = request.POST.get('description', instance.description)
                data['price'] = request.POST.get('price', str(instance.price))
                data['category'] = request.POST.get('category', instance.category)
                data['stock'] = request.POST.get('stock', str(instance.stock))
                data['popular'] = request.POST.get('popular', str(instance.popular)).lower() == 'true'
                
                # Handle image file upload
                if 'image_file' in request.FILES:
                    image_file = request.FILES['image_file']
                    # Generate unique filename
                    file_ext = os.path.splitext(image_file.name)[1]
                    filename = f"products/{uuid.uuid4()}{file_ext}"
                    
                    # Save file to media directory
                    from django.conf import settings
                    media_path = os.path.join(settings.MEDIA_ROOT, filename)
                    os.makedirs(os.path.dirname(media_path), exist_ok=True)
                    
                    with open(media_path, 'wb+') as destination:
                        for chunk in image_file.chunks():
                            destination.write(chunk)
                    
                    # Set image URL to the uploaded file path
                    data['image'] = f"/media/{filename}"
                else:
                    # Keep existing image if no new file uploaded
                    data['image'] = instance.image
            else:
                # Handle JSON data
                data = request.data.copy()
            
            # Ensure instance ID is present
            if 'id' not in data or not data.get('id'):
                data['id'] = instance.id
            
            serializer = self.get_serializer(instance, data=data, partial=partial)
            serializer.is_valid(raise_exception=True)
            self.perform_update(serializer)
            return Response(serializer.data)
        except Exception as e:
            import traceback
            traceback.print_exc()
            err_msg = str(getattr(e, 'detail', e))
            return Response(
                {'error': err_msg, 'detail': err_msg},
                status=status.HTTP_400_BAD_REQUEST
            )

    def perform_update(self, serializer):
        old_price = serializer.instance.price
        updated_instance = serializer.save()
        if old_price != updated_instance.price:
            try:
                AuditLog.objects.create(
                    actor=self.request.user if self.request.user and self.request.user.is_authenticated else None,
                    action=AuditLog.ACTION_PRICE_CHANGE,
                    resource_type='Product',
                    resource_id=str(updated_instance.id),
                    before={'price': float(old_price)},
                    after={'price': float(updated_instance.price)},
                    notes=f"Price changed from {old_price} to {updated_instance.price}",
                )
            except Exception:
                pass

class CustomerViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Customers resource — read-only, admin-only.
    Customer PII (name, email, phone) is sensitive; only admins may access it.
    """
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    lookup_field = 'id'
    permission_classes = [IsAdmin]

    def get_queryset(self):
        queryset = Customer.objects.all()
        search = self.request.query_params.get('search', None)

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(email__icontains=search) |
                Q(phone__icontains=search)
            )

        return queryset


class PromotionViewSet(viewsets.ModelViewSet):
    queryset = Promotion.objects.all()
    serializer_class = PromotionSerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def validate_code(self, request):
        code = request.data.get('code', '').strip().upper()
        order_amount = float(request.data.get('order_amount', 0))

        try:
            promo = Promotion.objects.get(code__iexact=code, is_active=True)
            if promo.min_order_amount and order_amount < float(promo.min_order_amount):
                return Response(
                    {'valid': False, 'message': f'Minimum order amount of KES {promo.min_order_amount} required.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            discount = 0.0
            if promo.discount_percent:
                discount = (float(promo.discount_percent) / 100.0) * order_amount
            elif promo.discount_amount:
                discount = float(promo.discount_amount)

            return Response({
                'valid': True,
                'code': promo.code,
                'discount_amount': round(discount, 2),
                'message': f'Promo code {promo.code} applied successfully!'
            })
        except Promotion.DoesNotExist:
            return Response(
                {'valid': False, 'message': 'Invalid or expired promotional code.'},
                status=status.HTTP_404_NOT_FOUND
            )


class RiderPayoutViewSet(viewsets.ModelViewSet):
    queryset = RiderPayout.objects.all()
    serializer_class = RiderPayoutSerializer
    permission_classes = [AllowAny]


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [AllowAny]


class PaymentTransactionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PaymentTransaction.objects.all()
    serializer_class = PaymentTransactionSerializer
    permission_classes = [AllowAny]


class LoyaltyAccountViewSet(viewsets.ModelViewSet):
    queryset = LoyaltyAccount.objects.all()
    serializer_class = LoyaltyAccountSerializer
    permission_classes = [AllowAny]
    lookup_field = 'customer_phone'


class SupportTicketViewSet(viewsets.ModelViewSet):
    queryset = SupportTicket.objects.all()
    serializer_class = SupportTicketSerializer
    permission_classes = [AllowAny]



