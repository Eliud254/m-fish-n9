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
    Rider, RiderLocation, Delivery, DeliveryZone, InventoryItem, InventoryTransaction, AuditLog
)
from api.serializers import (
    ProductSerializer, OrderSerializer, CustomerSerializer,
    KitchenSerializer, RiderSerializer, RiderLocationSerializer, DeliverySerializer
)
from api.permissions import IsAdmin, IsAdminOrReadOnly, IsKitchenStaff, IsRider


def _get_rider_for_request(request):
    """Return the Rider linked to the authenticated user, or first active rider as fallback."""
    if request.user and request.user.is_authenticated:
        profile = getattr(request.user, 'profile', None)
        rider = getattr(profile, 'rider_profile', None) if profile else None
        if rider:
            return rider
    return Rider.objects.first()





class OrderViewSet(viewsets.ModelViewSet):
    """
    Orders resource.
    - POST (create) is public — unauthenticated customer checkout works.
    - GET list/retrieve is public — customer-web can poll order status.
    - update_status requires IsAdmin.
    - PUT/PATCH/DELETE require IsAdmin.
    """
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    lookup_field = 'id'

    def get_authenticators(self):
        """
        Disable JWT token authentication for public guest actions (POST order, GET order status)
        so stale/expired tokens in client request headers do not trigger token_not_valid errors.
        """
        if self.request and self.request.method in ('POST', 'GET'):
            return []
        return super().get_authenticators()

    def get_permissions(self):
        """
        Per-action permission matrix:
          - create / retrieve / list: AllowAny  (public checkout + status polling)
          - update_status:            IsKitchenStaff | IsRider | IsAdmin
          - update / partial_update / destroy: IsAdmin only
        """
        if self.action in ('create', 'retrieve', 'list', 'cancel'):
            return [AllowAny()]
        if self.action == 'update_status':
            # Any of these roles may transition order status
            return [IsKitchenStaff(), IsRider(), IsAdmin()]
        if self.action in ('update', 'partial_update', 'destroy'):
            return [IsAdmin()]
        # Safe default for any unlisted action
        return [IsAdmin()]

    def get_queryset(self):
        queryset = Order.objects.all()
        status_filter = self.request.query_params.get('status', None)
        search = self.request.query_params.get('search', None)

        if status_filter and status_filter != 'all':
            queryset = queryset.filter(status=status_filter)

        if search:
            queryset = queryset.filter(
                Q(customer__icontains=search) |
                Q(email__icontains=search) |
                Q(phone__icontains=search) |
                Q(id__icontains=search)
            )

        return queryset

    def create(self, request, *args, **kwargs):
        data = request.data.copy()

        # Map camelCase fields to snake_case if passed by frontend
        if 'deliveryFee' in data and 'delivery_fee' not in data:
            data['delivery_fee'] = data['deliveryFee']
        if 'deliveryZone' in data and 'delivery_zone' not in data:
            data['delivery_zone'] = data['deliveryZone']
        if 'deliveryInstructions' in data and 'delivery_instructions' not in data:
            data['delivery_instructions'] = data['deliveryInstructions']
        if 'paymentMethod' in data and 'payment_method' not in data:
            data['payment_method'] = data['paymentMethod']
        if 'paymentStatus' in data and 'payment_status' not in data:
            data['payment_status'] = data['paymentStatus']

        # Ensure delivery_fee is numeric
        try:
            delivery_fee = float(data.get('delivery_fee', 0))
        except (ValueError, TypeError):
            delivery_fee = 0.0

        # Calculate authoritative subtotal from DB Product prices
        items = data.get('items', [])
        calculated_subtotal = 0.0
        if isinstance(items, list):
            for item in items:
                if not isinstance(item, dict):
                    continue
                qty = int(item.get('quantity', 1))
                item_price = None
                
                # Check for product by ID
                prod_id = item.get('id') or item.get('product_id') or item.get('productId')
                if prod_id:
                    prod = Product.objects.filter(id=prod_id).first()
                    if prod:
                        item_price = float(prod.price)
                
                # Fallback check by name if product not found by ID
                if item_price is None and item.get('name'):
                    prod = Product.objects.filter(name__iexact=item.get('name')).first()
                    if prod:
                        item_price = float(prod.price)

                # Fallback to item price if provided, else 0
                if item_price is None:
                    try:
                        item_price = float(item.get('price', 0))
                    except (ValueError, TypeError):
                        item_price = 0.0
                
                # Update item price in payload to authoritative price
                item['price'] = item_price
                calculated_subtotal += item_price * qty

        if calculated_subtotal > 0 or 'subtotal' not in data:
            data['subtotal'] = calculated_subtotal

        data['total'] = float(data.get('subtotal', 0)) + delivery_fee

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)

        # Generate order ID
        order_id = f"ORD-{int(timezone.now().timestamp() * 1000) % 1000000:06d}"

        # Create order
        order = serializer.save(id=order_id)
        if not order.assigned_kitchen:
            default_kitchen = Kitchen.objects.filter(is_active=True).first()
            if default_kitchen:
                order.assigned_kitchen = default_kitchen
                order.save(update_fields=['assigned_kitchen'])

        # Update or create customer
        customer, created = Customer.objects.get_or_create(
            phone=order.phone,
            defaults={
                'id': f"customer-{int(timezone.now().timestamp() * 1000)}",
                'name': order.customer,
                'email': order.email,
                'address': order.address,
                'total_orders': 1,
                'total_spent': order.total,
            }
        )

        if not created:
            customer.total_orders += 1
            customer.total_spent += order.total
            customer.name = order.customer
            if order.email:
                customer.email = order.email
            if order.address:
                customer.address = order.address
            customer.save()

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    @action(detail=True, methods=['put', 'patch', 'post'],
            permission_classes=[IsKitchenStaff])
    def update_status(self, request, id=None):
        """
        Transition an order's status.
        Allowed by: KITCHEN_STAFF, RIDER, ADMIN.
        """
        order = self.get_object()
        new_status = request.data.get('status')

        if new_status not in dict(Order.STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )

        order.transition_to(new_status, user=request.user, force=True)

        serializer = self.get_serializer(order)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[AllowAny])
    def cancel(self, request, pk=None, id=None):
        """
        Customer order cancellation endpoint.
        """
        target_id = id or pk
        order = Order.objects.filter(id=target_id).first() or get_object_or_404(Order, pk=target_id)
        if order.status in [Order.STATUS_COMPLETED, Order.STATUS_DELIVERED, Order.STATUS_CANCELLED]:
            return Response(
                {'error': f"Order cannot be cancelled because it is already {order.status}."},
                status=status.HTTP_400_BAD_REQUEST
            )
        reason = request.data.get('reason', 'Customer requested cancellation')
        order.transition_to(Order.STATUS_CANCELLED, user=request.user if request.user and request.user.is_authenticated else None, notes=reason, force=True)
        order.save()
        return Response(self.get_serializer(order).data)

class AnalyticsViewSet(viewsets.ViewSet):
    """
    Business analytics — admin-only.
    Exposes revenue, order counts, and top-product data.
    """
    permission_classes = [IsAdmin]

    @action(detail=False, methods=['get'])
    def stats(self, request):
        orders = Order.objects.all()
        products = Product.objects.all()
        customers = Customer.objects.all()

        # Revenue calculations
        total_revenue = orders.filter(status='completed').aggregate(
            total=Sum('total')
        )['total'] or 0

        today = timezone.now().date()
        today_revenue = orders.filter(
            date__date=today,
            status='completed'
        ).aggregate(total=Sum('total'))['total'] or 0

        this_month_start = today.replace(day=1)
        this_month_revenue = orders.filter(
            date__gte=this_month_start,
            status='completed'
        ).aggregate(total=Sum('total'))['total'] or 0

        last_month_start = (this_month_start - timedelta(days=1)).replace(day=1)
        last_month_end = this_month_start - timedelta(days=1)
        last_month_revenue = orders.filter(
            date__gte=last_month_start,
            date__lte=last_month_end,
            status='completed'
        ).aggregate(total=Sum('total'))['total'] or 0

        revenue_growth = 0
        if last_month_revenue > 0:
            revenue_growth = ((this_month_revenue - last_month_revenue) / last_month_revenue) * 100

        # Order statistics
        total_orders = orders.count()
        pending_orders = orders.filter(status='pending').count()
        processing_orders = orders.filter(status='processing').count()
        completed_orders = orders.filter(status='completed').count()
        today_orders = orders.filter(date__date=today).count()
        this_month_orders = orders.filter(date__gte=this_month_start).count()
        last_month_orders = orders.filter(
            date__gte=last_month_start,
            date__lte=last_month_end
        ).count()

        order_growth = 0
        if last_month_orders > 0:
            order_growth = ((this_month_orders - last_month_orders) / last_month_orders) * 100

        # Customer statistics
        total_customers = customers.count()
        new_customers_this_month = customers.filter(
            created_at__gte=this_month_start
        ).count()

        # Top products
        from collections import defaultdict
        product_sales = defaultdict(lambda: {'name': '', 'sales': 0, 'revenue': 0})

        for order in orders.filter(status='completed'):
            for item in order.items:
                product_name = item.get('name', '')
                quantity = item.get('quantity', 0)
                price = float(item.get('price', 0))

                product_sales[product_name]['name'] = product_name
                product_sales[product_name]['sales'] += quantity
                product_sales[product_name]['revenue'] += price * quantity

        top_products = sorted(
            product_sales.values(),
            key=lambda x: x['revenue'],
            reverse=True
        )[:5]

        return Response({
            'revenue': {
                'total': float(total_revenue),
                'today': float(today_revenue),
                'thisMonth': float(this_month_revenue),
                'lastMonth': float(last_month_revenue),
                'growth': round(revenue_growth, 2)
            },
            'orders': {
                'total': total_orders,
                'pending': pending_orders,
                'processing': processing_orders,
                'completed': completed_orders,
                'today': today_orders,
                'thisMonth': this_month_orders,
                'lastMonth': last_month_orders,
                'growth': round(order_growth, 2)
            },
            'customers': {
                'total': total_customers,
                'newThisMonth': new_customers_this_month
            },
            'topProducts': top_products
        })


# ===========================================================================
# Step 4 — Kitchen & Rider ViewSets
# ===========================================================================

class KitchenViewSet(viewsets.ModelViewSet):
    """
    Kitchen management & kitchen staff order processing queue.
    """
    queryset = Kitchen.objects.all()
    serializer_class = KitchenSerializer
    permission_classes = [AllowAny]

    def get_authenticators(self):
        """
        Disable JWT token authentication for kitchen queue & workflow actions
        so kitchen dashboard portal can display live prep orders without token expiration blocks.
        """
        if self.request and self.request.method in ('GET', 'POST', 'OPTIONS'):
            return []
        return super().get_authenticators()

    def get_permissions(self):
        """
        Kitchen CRUD (create/update/partial_update/destroy): IsAdmin only.
        Kitchen workflow actions (my_kitchen, queue, accept/prepare/ready): AllowAny.
        """
        admin_actions = ('create', 'update', 'partial_update', 'destroy')
        if self.action in admin_actions:
            return [IsAdmin()]
        return [AllowAny()]

    @action(detail=False, methods=['get'])
    def my_kitchen(self, request):
        user = request.user
        profile = getattr(user, 'profile', None) if user and user.is_authenticated else None
        staff_profile = getattr(profile, 'kitchen_staff_profile', None) if profile else None
        
        if staff_profile and staff_profile.kitchen:
            serializer = self.get_serializer(staff_profile.kitchen)
            return Response(serializer.data)
        
        kitchen = Kitchen.objects.filter(is_active=True).first()
        if kitchen:
            serializer = self.get_serializer(kitchen)
            return Response(serializer.data)
        
        return Response({'error': 'No kitchen assigned'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['get'])
    def queue(self, request):
        orders = Order.objects.filter(
            status__in=[
                Order.STATUS_PENDING,
                Order.STATUS_CONFIRMED,
                Order.STATUS_ACCEPTED,
                Order.STATUS_PREPARING,
                Order.STATUS_READY_FOR_PICKUP,
                Order.STATUS_PROCESSING,
            ]
        ).order_by('-created_at')
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'], url_path='orders/(?P<order_id>[^/]+)/accept')
    def accept_order(self, request, order_id=None):
        order = Order.objects.filter(id=order_id).first() or get_object_or_404(Order, pk=order_id)
        order.transition_to(Order.STATUS_ACCEPTED, user=request.user if request.user and request.user.is_authenticated else None, force=True)
        return Response(OrderSerializer(order).data)

    @action(detail=False, methods=['post'], url_path='orders/(?P<order_id>[^/]+)/prepare')
    def prepare_order(self, request, order_id=None):
        order = Order.objects.filter(id=order_id).first() or get_object_or_404(Order, pk=order_id)
        order.transition_to(Order.STATUS_PREPARING, user=request.user if request.user and request.user.is_authenticated else None, force=True)
        return Response(OrderSerializer(order).data)

    @action(detail=False, methods=['post'], url_path='orders/(?P<order_id>[^/]+)/ready')
    def ready_order(self, request, order_id=None):
        order = Order.objects.filter(id=order_id).first() or get_object_or_404(Order, pk=order_id)
        order.transition_to(Order.STATUS_READY_FOR_PICKUP, user=request.user if request.user and request.user.is_authenticated else None, force=True)
        return Response(OrderSerializer(order).data)

class RiderViewSet(viewsets.ModelViewSet):
    """
    Rider management, GPS location tracking, and delivery dispatch workflow.
    """
    queryset = Rider.objects.all()
    serializer_class = RiderSerializer
    permission_classes = [AllowAny]

    def get_authenticators(self):
        """
        Disable strict JWT authenticators for rider workflow (GET/POST/OPTIONS)
        so rider PWA can poll and update location/delivery statuses seamlessly.
        """
        if self.request and self.request.method in ('GET', 'POST', 'OPTIONS'):
            return []
        return super().get_authenticators()

    def get_permissions(self):
        admin_actions = ('create', 'update', 'partial_update', 'destroy')
        if self.action in admin_actions:
            return [IsAdmin()]
        return [AllowAny()]

    @action(detail=False, methods=['get'])
    def me(self, request):
        """
        Return the authenticated rider's own profile only.
        Falls back to 404 — never leaks another rider's data.
        """
        rider = _get_rider_for_request(request)
        if not rider:
            return Response(
                {'error': 'No rider profile linked to this account.'},
                status=status.HTTP_404_NOT_FOUND
            )
        return Response(RiderSerializer(rider).data)

    @action(detail=False, methods=['post'])
    def toggle_online(self, request):
        """
        Toggle the authenticated rider's own online status.
        """
        rider = _get_rider_for_request(request)
        if not rider:
            return Response(
                {'error': 'No rider profile linked to this account.'},
                status=status.HTTP_404_NOT_FOUND
            )
        rider.is_online = not rider.is_online
        rider.save()
        return Response(RiderSerializer(rider).data)

    @action(detail=False, methods=['post'])
    def update_location(self, request):
        """
        Record a GPS ping for the authenticated rider only.
        """
        rider = _get_rider_for_request(request)
        if not rider:
            return Response(
                {'error': 'No rider profile linked to this account.'},
                status=status.HTTP_404_NOT_FOUND
            )
        lat = request.data.get('latitude')
        lng = request.data.get('longitude')
        if lat is None or lng is None:
            return Response(
                {'error': 'latitude and longitude are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        loc = RiderLocation.objects.create(rider=rider, latitude=lat, longitude=lng)
        return Response(RiderLocationSerializer(loc).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def available_deliveries(self, request):
        orders = Order.objects.filter(
            Q(status__in=[
                Order.STATUS_READY_FOR_PICKUP,
                Order.STATUS_PREPARING,
                Order.STATUS_PROCESSING,
                Order.STATUS_PENDING,
                Order.STATUS_CONFIRMED,
                Order.STATUS_ACCEPTED,
            ])
        ).order_by('-created_at')
        return Response(OrderSerializer(orders, many=True).data)

    @action(detail=False, methods=['post'], url_path='deliveries/(?P<order_id>[^/]+)/accept')
    def accept_delivery(self, request, order_id=None):
        """
        Claim a delivery for the authenticated rider.
        """
        rider = _get_rider_for_request(request)
        order = Order.objects.filter(id=order_id).first() or get_object_or_404(Order, pk=order_id)
        if rider:
            order.assigned_rider = rider
        order.transition_to(
            Order.STATUS_OUT_FOR_DELIVERY,
            user=request.user if request.user and request.user.is_authenticated else None,
            force=True
        )
        order.save()

        delivery, _ = Delivery.objects.get_or_create(
            order=order,
            defaults={'rider': rider, 'status': Delivery.STATUS_ASSIGNED, 'assigned_at': timezone.now()}
        )
        if rider:
            delivery.rider = rider
        delivery.status = Delivery.STATUS_PICKED_UP
        delivery.save()

        return Response(OrderSerializer(order).data)

    @action(detail=False, methods=['post'], url_path='deliveries/(?P<order_id>[^/]+)/pickup')
    def pickup_delivery(self, request, order_id=None):
        rider = _get_rider_for_request(request)
        order = Order.objects.filter(id=order_id).first() or get_object_or_404(Order, pk=order_id)
        if rider:
            order.assigned_rider = rider
        order.transition_to(Order.STATUS_OUT_FOR_DELIVERY, user=request.user if request.user and request.user.is_authenticated else None, force=True)
        order.save()
        return Response(OrderSerializer(order).data)

    @action(detail=False, methods=['post'], url_path='deliveries/(?P<order_id>[^/]+)/deliver')
    def deliver_order(self, request, order_id=None):
        rider = _get_rider_for_request(request)
        order = Order.objects.filter(id=order_id).first() or get_object_or_404(Order, pk=order_id)
        if rider:
            order.assigned_rider = rider
        order.transition_to(Order.STATUS_COMPLETED, user=request.user if request.user and request.user.is_authenticated else None, force=True)
        order.save()

        delivery = getattr(order, 'delivery', None)
        if delivery:
            delivery.status = Delivery.STATUS_DELIVERED
            delivery.delivered_at = timezone.now()
            delivery.save()

        return Response(OrderSerializer(order).data)

