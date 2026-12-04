import uuid
from decimal import Decimal
from datetime import datetime, timedelta
from django.conf import settings
from django.utils import timezone
from django.db.models import Q, Sum, Count, Avg, CharField
from django.db.models.functions import Cast
from django.contrib.auth import authenticate
from rest_framework import viewsets, status, generics
from rest_framework.decorators import api_view, permission_classes, authentication_classes, action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework_simplejwt.tokens import RefreshToken

from .permissions import (
    IsAdminRole,
    IsAdminOrKitchen,
    IsAdminOrRider,
    IsStaffRole,
    IsAdminOrKitchenOrReadOnly,
)
from .models import (
    User, Customer, Kitchen, Rider, Product,
    Order, OrderItem, Payment, Delivery,
    Inventory, InventoryHistory, RiderPayout,
    Loyalty, Promotion, SupportTicket, AuditLog,
    OrderStatus, UserRole
)
from .serializers import (
    UserSerializer, CustomerSerializer, KitchenSerializer, RiderSerializer,
    ProductSerializer, OrderSerializer, OrderItemSerializer, PaymentSerializer,
    DeliverySerializer, InventorySerializer, InventoryHistorySerializer,
    RiderPayoutSerializer, LoyaltySerializer, PromotionSerializer,
    SupportTicketSerializer, AuditLogSerializer
)


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


# ─── Auth Views ─────────────────────────────────────────────────────────────

@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def login_view(request):
    """
    Standard login endpoint: accepts { email, password }
    """
    email = request.data.get('email', '').strip()
    password = request.data.get('password', '')

    if not email or not password:
        return Response({'error': 'Email and password are required'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(request, email=email, password=password)
    if not user:
        try:
            candidate = User.objects.filter(Q(email__iexact=email) | Q(name__iexact=email)).first()
            if candidate and candidate.check_password(password):
                user = candidate
        except Exception:
            pass

    if not user:
        return Response({'error': 'Invalid credentials. Please verify your email and password.'}, status=status.HTTP_401_UNAUTHORIZED)

    tokens = get_tokens_for_user(user)
    return Response({
        'access': tokens['access'],
        'refresh': tokens['refresh'],
        'user': {
            'id': str(user.id),
            'name': user.name,
            'email': user.email,
            'role': user.role,
            'phone': user.phone or '',
        }
    })


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def staff_token_view(request):
    """
    Staff login endpoint: kitchen or rider quick staff login
    """
    email = request.data.get('email', '').strip()
    password = request.data.get('password', '')

    user = None
    candidate = User.objects.filter(Q(email__iexact=email) | Q(name__iexact=email)).first()
    if candidate and candidate.check_password(password):
        user = candidate

    if not user:
        return Response({'error': 'Invalid staff credentials'}, status=status.HTTP_401_UNAUTHORIZED)

    tokens = get_tokens_for_user(user)
    return Response({
        'access': tokens['access'],
        'refresh': tokens['refresh'],
        'user': {
            'id': str(user.id),
            'name': user.name,
            'email': user.email,
            'role': user.role,
            'phone': user.phone or '',
        }
    })


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def register_view(request):
    """
    Customer registration endpoint
    """
    name = request.data.get('name', '').strip()
    email = request.data.get('email', '').strip()
    phone = request.data.get('phone', '').strip()
    password = request.data.get('password', '')

    if not name or not email or not password:
        return Response({'error': 'Name, email, and password are required'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(email__iexact=email).exists():
        return Response({'error': 'An account with this email already exists'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(
        email=email,
        password=password,
        name=name,
        phone=phone,
        role=UserRole.CUSTOMER
    )

    customer = Customer.objects.create(user=user)
    Loyalty.objects.create(customer=customer, points=50, tier='BRONZE')

    tokens = get_tokens_for_user(user)
    return Response({
        'access': tokens['access'],
        'refresh': tokens['refresh'],
        'user': {
            'id': str(user.id),
            'name': user.name,
            'email': user.email,
            'role': user.role,
            'phone': user.phone or '',
        }
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    """
    Returns current authenticated user details
    """
    user = request.user
    return Response({
        'user': {
            'id': str(user.id),
            'name': user.name,
            'email': user.email,
            'role': user.role,
            'phone': user.phone or '',
        }
    })


# ─── Products & Menu ViewSet ────────────────────────────────────────────────

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by('order_index', '-created_at')
    serializer_class = ProductSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    permission_classes = [IsAdminOrKitchenOrReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        popular = self.request.query_params.get('popular')

        if category and category.lower() != 'all':
            qs = qs.filter(category__iexact=category)
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(description__icontains=search))
        if popular is not None:
            is_pop = popular.lower() in ('true', '1')
            qs = qs.filter(popular=is_pop)

        return qs

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        image_file = request.FILES.get('image_file') or request.FILES.get('image')

        is_available = data.get('isAvailable', data.get('is_available', 'true'))
        data['is_available'] = str(is_available).lower() in ('true', '1')

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()

        if image_file:
            product.image = image_file
            product.save()

        Inventory.objects.get_or_create(
            product=product,
            defaults={
                'item_name': product.name,
                'category': product.category,
                'quantity': product.stock,
                'unit': 'pieces',
                'unit_cost': product.price * Decimal('0.6'),
            }
        )

        return Response(self.get_serializer(product).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        data = request.data.copy()

        image_file = request.FILES.get('image_file') or request.FILES.get('image')
        if 'isAvailable' in data:
            data['is_available'] = str(data['isAvailable']).lower() in ('true', '1')

        serializer = self.get_serializer(instance, data=data, partial=partial)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()

        if image_file:
            product.image = image_file
            product.save()

        return Response(self.get_serializer(product).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def menu_daily(request):
    products = Product.objects.filter(is_available=True)[:6]
    serializer = ProductSerializer(products, many=True, context={'request': request})
    return Response({'items': serializer.data, 'special': 'Fresh Lake Victoria Tilapia'})


@api_view(['GET'])
@permission_classes([AllowAny])
def menu_featured(request):
    products = Product.objects.filter(featured=True, is_available=True)
    if not products.exists():
        products = Product.objects.filter(popular=True, is_available=True)[:4]
    serializer = ProductSerializer(products, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def menu_list_by_type(request):
    type_param = request.query_params.get('type')
    qs = Product.objects.filter(is_available=True)
    if type_param:
        qs = qs.filter(category__iexact=type_param)
    serializer = ProductSerializer(qs, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['PATCH'])
@permission_classes([IsAdminOrKitchen])
def menu_update_availability(request, pk):
    try:
        product = Product.objects.get(pk=pk)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

    available = request.data.get('available', request.data.get('isAvailable', True))
    product.is_available = bool(available)
    product.save()
    return Response(ProductSerializer(product, context={'request': request}).data)


@api_view(['PATCH'])
@permission_classes([IsAdminRole])
def menu_set_featured(request, pk):
    try:
        product = Product.objects.get(pk=pk)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

    featured = request.data.get('featured', True)
    product.featured = bool(featured)
    product.save()
    return Response(ProductSerializer(product, context={'request': request}).data)


@api_view(['POST'])
@permission_classes([IsAdminRole])
def menu_reorder(request):
    items = request.data.get('items', [])
    for item in items:
        prod_id = item.get('id')
        order = item.get('order', 0)
        if prod_id:
            Product.objects.filter(pk=prod_id).update(order_index=order)
    return Response({'success': True, 'message': 'Menu reordered successfully'})


@api_view(['POST'])
@permission_classes([IsAdminRole])
def menu_create_promotion(request):
    serializer = PromotionSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    promo = serializer.save()
    return Response(serializer.data, status=status.HTTP_201_CREATED)


# ─── Orders ViewSet ─────────────────────────────────────────────────────────

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().prefetch_related('items__product', 'customer__user', 'kitchen', 'rider__user').order_by('-created_at')
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.action in ('create', 'retrieve', 'list', 'cancel'):
            return [AllowAny()]
        return [IsStaffRole()]

    def get_queryset(self):
        qs = super().get_queryset().annotate(id_str=Cast('id', CharField()))
        user = self.request.user
        role = str(getattr(user, 'role', '') or '').upper()
        is_staff = user.is_authenticated and (
            getattr(user, 'is_superuser', False)
            or role in (UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.KITCHEN_STAFF, UserRole.RIDER)
        )

        # Scope list view so unauthenticated callers cannot dump all orders/addresses
        if self.action == 'list' and not is_staff:
            search_param = (self.request.query_params.get('search') or '').strip().lstrip('#')
            if search_param:
                qs = qs.filter(
                    Q(id_str__icontains=search_param) |
                    Q(customer__user__phone__icontains=search_param) |
                    Q(delivery_address__icontains=search_param)
                )
            elif user.is_authenticated:
                qs = qs.filter(customer__user=user)
            else:
                return Order.objects.none()

        status_param = self.request.query_params.get('status')
        search = (self.request.query_params.get('search') or '').strip().lstrip('#')
        customer_id = self.request.query_params.get('customer')

        if status_param and status_param.lower() != 'all':
            qs = qs.filter(status__iexact=status_param)
        if search:
            qs = qs.filter(
                Q(id_str__icontains=search) |
                Q(customer__user__name__icontains=search) |
                Q(customer__user__phone__icontains=search) |
                Q(delivery_address__icontains=search) |
                Q(notes__icontains=search)
            )
        if customer_id and is_staff:
            qs = qs.filter(customer__id=customer_id)

        return qs

    def create(self, request, *args, **kwargs):
        data = request.data
        customer_data = data.get('customer')
        items_data = data.get('items', [])
        raw_address = data.get('deliveryAddress') or data.get('delivery_address')
        address_str = str(data.get('address', '')).strip()
        delivery_zone = str(data.get('deliveryZone', data.get('delivery_zone', ''))).strip()
        phone = str(data.get('phone', '')).strip()
        notes = str(data.get('notes', '') or data.get('deliveryInstructions', '')).strip()

        if isinstance(raw_address, dict) and raw_address:
            delivery_address = dict(raw_address)
        else:
            delivery_address = {
                'street': address_str or (str(raw_address) if raw_address else ''),
                'city': delivery_zone,
            }

        customer_name = ''
        customer = None
        if isinstance(customer_data, dict):
            customer_name = str(customer_data.get('name', '')).strip()
            c_id = customer_data.get('id')
            if c_id:
                try:
                    uuid.UUID(str(c_id))
                    customer = Customer.objects.filter(id=c_id).first()
                except ValueError:
                    pass
        elif customer_data:
            try:
                uuid.UUID(str(customer_data))
                customer = Customer.objects.filter(id=customer_data).first()
            except ValueError:
                customer_name = str(customer_data).strip()

        if not customer and request.user.is_authenticated:
            customer = getattr(request.user, 'customer_profile', None)

        if customer_name and 'customerName' not in delivery_address:
            delivery_address['customerName'] = customer_name
        if phone and 'phone' not in delivery_address:
            delivery_address['phone'] = phone

        total = Decimal(str(data.get('total') or data.get('subtotal') or '0'))
        delivery_fee = Decimal(str(data.get('deliveryFee', data.get('delivery_fee', '0'))))

        kitchen = Kitchen.objects.first()

        order = Order.objects.create(
            customer=customer,
            kitchen=kitchen,
            status=OrderStatus.PENDING,
            delivery_address=delivery_address,
            total=total,
            delivery_fee=delivery_fee,
            notes=notes
        )

        calc_total = Decimal('0')
        for item_data in items_data:
            prod_id = item_data.get('productId') or item_data.get('product_id') or item_data.get('id')
            if not prod_id and isinstance(item_data.get('product'), dict):
                prod_id = item_data['product'].get('id')

            item_name = str(item_data.get('name') or item_data.get('label') or '').strip()
            quantity = int(item_data.get('quantity', 1))
            unit_price = Decimal(str(
                item_data.get('unitPrice')
                or item_data.get('unit_price')
                or item_data.get('price')
                or '0'
            ))
            prep_style = str(item_data.get('prepStyle') or item_data.get('prep_style') or '').strip()

            product = None
            if prod_id:
                try:
                    uuid.UUID(str(prod_id))
                    product = Product.objects.filter(id=prod_id).first()
                except ValueError:
                    product = None
            if not product and item_name:
                product = Product.objects.filter(name__iexact=item_name).first()
            if not product and item_name and not prep_style:
                prep_style = item_name

            if product and unit_price <= 0:
                unit_price = product.price

            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                unit_price=unit_price,
                prep_style=prep_style
            )
            calc_total += (unit_price * quantity)

        if total <= 0:
            order.total = calc_total + delivery_fee
            order.save()

        Delivery.objects.create(
            order=order,
            pickup_location=kitchen.address if kitchen else {},
            delivery_location=delivery_address,
            status=order.status
        )

        return Response(OrderSerializer(order, context={'request': request}).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['PUT', 'PATCH'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if not new_status:
            return Response({'error': 'Status is required'}, status=status.HTTP_400_BAD_REQUEST)

        order.status = new_status
        order.save()

        if hasattr(order, 'delivery_record'):
            order.delivery_record.status = new_status
            if new_status == OrderStatus.PICKED_UP and not order.delivery_record.picked_up_at:
                order.delivery_record.picked_up_at = timezone.now()
            elif new_status == OrderStatus.DELIVERED and not order.delivery_record.delivered_at:
                order.delivery_record.delivered_at = timezone.now()
            order.delivery_record.save()

        return Response(OrderSerializer(order, context={'request': request}).data)

    @action(detail=True, methods=['POST'])
    def cancel(self, request, pk=None):
        order = self.get_object()
        reason = request.data.get('reason', 'Customer requested cancellation')
        order.status = OrderStatus.CANCELLED
        order.cancellation_reason = reason
        order.save()

        if hasattr(order, 'delivery_record'):
            order.delivery_record.status = OrderStatus.CANCELLED
            order.delivery_record.save()

        return Response(OrderSerializer(order, context={'request': request}).data)


# ─── Customers ViewSet ──────────────────────────────────────────────────────

class CustomerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Customer.objects.select_related('user').all().order_by('-created_at')
    serializer_class = CustomerSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        qs = super().get_queryset()
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(
                Q(user__name__icontains=search) |
                Q(user__email__icontains=search) |
                Q(user__phone__icontains=search)
            )
        return qs


# ─── Kitchen ViewSet ────────────────────────────────────────────────────────

class KitchenViewSet(viewsets.ModelViewSet):
    queryset = Kitchen.objects.all().order_by('name')
    serializer_class = KitchenSerializer
    permission_classes = [IsAdminOrKitchen]

    @action(detail=False, methods=['GET'])
    def my_kitchen(self, request):
        kitchen = Kitchen.objects.first()
        if not kitchen:
            kitchen = Kitchen.objects.create(name='Main Hub Kitchen')
        return Response(KitchenSerializer(kitchen, context={'request': request}).data)

    @action(detail=False, methods=['GET'])
    def queue(self, request):
        queue_statuses = [
            OrderStatus.CONFIRMED,
            OrderStatus.ACCEPTED,
            OrderStatus.PREPARING,
            OrderStatus.READY_FOR_PICKUP
        ]
        orders = Order.objects.filter(status__in=queue_statuses).order_by('created_at')
        return Response(OrderSerializer(orders, many=True, context={'request': request}).data)

    @action(detail=False, methods=['POST'], url_path='orders/(?P<order_id>[^/.]+)/accept')
    def accept_order(self, request, order_id=None):
        try:
            order = Order.objects.get(pk=order_id)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        order.status = OrderStatus.ACCEPTED
        order.save()
        return Response(OrderSerializer(order, context={'request': request}).data)

    @action(detail=False, methods=['POST'], url_path='orders/(?P<order_id>[^/.]+)/prepare')
    def prepare_order(self, request, order_id=None):
        try:
            order = Order.objects.get(pk=order_id)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        order.status = OrderStatus.PREPARING
        order.save()
        return Response(OrderSerializer(order, context={'request': request}).data)

    @action(detail=False, methods=['POST'], url_path='orders/(?P<order_id>[^/.]+)/ready')
    def ready_order(self, request, order_id=None):
        try:
            order = Order.objects.get(pk=order_id)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        order.status = OrderStatus.READY_FOR_PICKUP
        order.save()
        return Response(OrderSerializer(order, context={'request': request}).data)

    @action(detail=True, methods=['GET'])
    def staff(self, request, pk=None):
        staff_users = User.objects.filter(role__in=[UserRole.KITCHEN_STAFF, UserRole.ADMIN])
        return Response(UserSerializer(staff_users, many=True).data)

    @action(detail=True, methods=['GET'])
    def menu(self, request, pk=None):
        products = Product.objects.all()
        return Response(ProductSerializer(products, many=True, context={'request': request}).data)

    @action(detail=True, methods=['GET'])
    def inventory(self, request, pk=None):
        inv = Inventory.objects.all()
        return Response(InventorySerializer(inv, many=True).data)

    @action(detail=True, methods=['GET'])
    def performance(self, request, pk=None):
        total_orders = Order.objects.count()
        completed = Order.objects.filter(status=OrderStatus.DELIVERED).count()
        avg_prep_time_min = 18
        return Response({
            'total_orders': total_orders,
            'completed_orders': completed,
            'avg_prep_time_minutes': avg_prep_time_min,
            'rating': 4.9,
        })

    @action(detail=True, methods=['PATCH'])
    def status(self, request, pk=None):
        kitchen = self.get_object()
        new_status = request.data.get('status')
        if new_status in ['OPEN', 'CLOSED', 'BUSY']:
            kitchen.status = new_status
            kitchen.save()
        return Response(KitchenSerializer(kitchen, context={'request': request}).data)

    @action(detail=True, methods=['PATCH'])
    def hours(self, request, pk=None):
        kitchen = self.get_object()
        hours = request.data.get('hours', request.data)
        if 'open' in hours:
            kitchen.open_time = hours['open']
        if 'close' in hours:
            kitchen.close_time = hours['close']
        kitchen.save()
        return Response(KitchenSerializer(kitchen, context={'request': request}).data)


# ─── Riders ViewSet ─────────────────────────────────────────────────────────

class RiderViewSet(viewsets.ModelViewSet):
    queryset = Rider.objects.select_related('user').all().order_by('-created_at')
    serializer_class = RiderSerializer

    def get_permissions(self):
        if self.action == 'apply':
            return [AllowAny()]
        if self.action in (
            'me',
            'toggle_online',
            'update_location',
            'available_deliveries',
            'accept_delivery',
            'pickup_delivery',
            'deliver_order',
            'deliveries',
            'earnings',
        ):
            return [IsAdminOrRider()]
        return [IsAdminRole()]

    def _resolve_rider(self, request):
        if request.user.is_authenticated and hasattr(request.user, 'rider_profile'):
            return request.user.rider_profile
        role = str(getattr(request.user, 'role', '') or '').upper()
        if getattr(request.user, 'is_superuser', False) or role in (UserRole.ADMIN, UserRole.SUPER_ADMIN):
            return Rider.objects.first()
        return None

    def get_queryset(self):
        qs = super().get_queryset()
        status_param = self.request.query_params.get('status')
        search = self.request.query_params.get('search')
        if status_param and status_param.lower() != 'all':
            qs = qs.filter(status__iexact=status_param)
        if search:
            qs = qs.filter(
                Q(user__name__icontains=search) |
                Q(user__phone__icontains=search) |
                Q(plate_number__icontains=search)
            )
        return qs

    @action(detail=False, methods=['POST'], authentication_classes=[], permission_classes=[AllowAny])
    def apply(self, request):
        data = request.data
        first_name = str(data.get('first_name', '')).strip()
        last_name = str(data.get('last_name', '')).strip()
        full_name = str(data.get('name', '')).strip() or f"{first_name} {last_name}".strip()

        email = str(data.get('email', '')).strip()
        phone = str(data.get('phone', '')).strip()
        password = str(data.get('password', ''))
        dob_raw = str(data.get('date_of_birth', '')).strip()
        national_id = str(data.get('national_id', '')).strip()

        street_address = str(data.get('street_address', '')).strip()
        city = str(data.get('city', '')).strip()
        postal_code = str(data.get('postal_code', '')).strip()
        delivery_zone = str(data.get('delivery_zone', '')).strip()
        availability = str(data.get('availability', 'Flexible')).strip() or 'Flexible'

        vehicle_type = str(data.get('vehicle_type', 'Motorcycle')).strip() or 'Motorcycle'
        vehicle_make_model = str(data.get('vehicle_make_model', '')).strip()
        vehicle_year = str(data.get('vehicle_year', '')).strip()
        vehicle_color = str(data.get('vehicle_color', '')).strip()
        plate_number = str(data.get('plate_number', '')).strip()
        license_number = str(data.get('license_number', '')).strip()
        license_expiry_raw = str(data.get('license_expiry', '')).strip()
        insurance_provider = str(data.get('insurance_provider', '')).strip()

        emergency_contact_name = str(data.get('emergency_contact_name', '')).strip()
        emergency_contact_phone = str(data.get('emergency_contact_phone', '')).strip()
        payout_method = str(data.get('payout_method', 'Mobile Money')).strip() or 'Mobile Money'
        payout_account = str(data.get('payout_account', '')).strip()

        def to_bool(val):
            if isinstance(val, bool):
                return val
            return str(val).strip().lower() in ('true', '1', 'yes', 'on')

        has_thermal_bag = to_bool(data.get('has_thermal_bag', False))
        background_check_consent = to_bool(data.get('background_check_consent', False))
        terms_accepted = to_bool(data.get('terms_accepted', False))

        if not full_name or not email or not phone or not password:
            return Response(
                {'error': 'Full name, email, phone number, and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if len(password) < 6:
            return Response(
                {'error': 'Password must be at least 6 characters.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not dob_raw or not national_id:
            return Response(
                {'error': 'Date of birth and national ID or passport number are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        try:
            date_of_birth = datetime.strptime(dob_raw, '%Y-%m-%d').date()
        except ValueError:
            return Response(
                {'error': 'Enter a valid date of birth (YYYY-MM-DD).'},
                status=status.HTTP_400_BAD_REQUEST
            )

        today = timezone.now().date()
        age = today.year - date_of_birth.year - ((today.month, today.day) < (date_of_birth.month, date_of_birth.day))
        if age < 18:
            return Response(
                {'error': 'You must be at least 18 years old to register as a rider.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not street_address or not city:
            return Response(
                {'error': 'Street address and city are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        motorized = vehicle_type.lower() in ('motorcycle', 'car')
        if motorized and (not plate_number or not license_number):
            return Response(
                {'error': 'License plate number and driver/rider license number are required for motor vehicles.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        license_expiry = None
        if license_expiry_raw:
            try:
                license_expiry = datetime.strptime(license_expiry_raw, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {'error': 'Enter a valid license expiry date (YYYY-MM-DD).'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if not emergency_contact_name or not emergency_contact_phone:
            return Response(
                {'error': 'Emergency contact name and phone number are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not payout_account:
            return Response(
                {'error': 'Payout phone number or account details are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not background_check_consent or not terms_accepted:
            return Response(
                {'error': 'Please confirm the background check consent and rider agreement to submit.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if User.objects.filter(email__iexact=email).exists():
            return Response(
                {'error': 'An account with this email already exists.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.create_user(
            email=email,
            password=password,
            name=full_name,
            phone=phone,
            role=UserRole.RIDER
        )
        rider = Rider.objects.create(
            user=user,
            date_of_birth=date_of_birth,
            national_id=national_id,
            street_address=street_address,
            city=city,
            postal_code=postal_code,
            delivery_zone=delivery_zone or city,
            availability=availability,
            vehicle_type=vehicle_type,
            vehicle_make_model=vehicle_make_model,
            vehicle_year=vehicle_year,
            vehicle_color=vehicle_color,
            plate_number=plate_number or 'N/A',
            license_number=license_number,
            license_expiry=license_expiry,
            insurance_provider=insurance_provider,
            emergency_contact_name=emergency_contact_name,
            emergency_contact_phone=emergency_contact_phone,
            payout_method=payout_method,
            payout_account=payout_account,
            has_thermal_bag=has_thermal_bag,
            background_check_consent=background_check_consent,
            terms_accepted=terms_accepted,
            status='OFFLINE',
            approved=False,
        )
        return Response(
            {
                'success': True,
                'message': 'Application received.',
                'rider': RiderSerializer(rider, context={'request': request}).data,
            },
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['GET'])
    def me(self, request):
        rider = self._resolve_rider(request)
        if not rider:
            return Response({'error': 'Rider profile not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(RiderSerializer(rider, context={'request': request}).data)

    @action(detail=False, methods=['POST'])
    def toggle_online(self, request):
        rider = self._resolve_rider(request)
        if not rider:
            return Response({'error': 'Rider not found'}, status=status.HTTP_404_NOT_FOUND)

        rider.is_online = not rider.is_online
        rider.status = 'AVAILABLE' if rider.is_online else 'OFFLINE'
        rider.save()
        return Response(RiderSerializer(rider, context={'request': request}).data)

    @action(detail=False, methods=['POST'])
    def update_location(self, request):
        rider = self._resolve_rider(request)
        if not rider:
            return Response({'error': 'Rider not found'}, status=status.HTTP_404_NOT_FOUND)

        lat = request.data.get('latitude') or request.data.get('lat')
        lon = request.data.get('longitude') or request.data.get('lon')
        if lat is not None and lon is not None:
            rider.lat = float(lat)
            rider.lon = float(lon)
            rider.save()
        return Response({'success': True, 'currentLocation': rider.currentLocation})

    @action(detail=False, methods=['GET'])
    def available_deliveries(self, request):
        orders = Order.objects.filter(
            status__in=[OrderStatus.READY_FOR_PICKUP, OrderStatus.PREPARING, OrderStatus.CONFIRMED]
        ).filter(rider__isnull=True).order_by('-created_at')
        return Response(OrderSerializer(orders, many=True, context={'request': request}).data)

    @action(detail=False, methods=['POST'], url_path='deliveries/(?P<order_id>[^/.]+)/accept')
    def accept_delivery(self, request, order_id=None):
        try:
            order = Order.objects.get(pk=order_id)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        rider = self._resolve_rider(request)
        if not rider:
            return Response({'error': 'Rider profile not found'}, status=status.HTTP_404_NOT_FOUND)

        order.rider = rider
        order.status = OrderStatus.RIDER_ASSIGNED
        order.save()

        if hasattr(order, 'delivery_record'):
            order.delivery_record.rider = rider
            order.delivery_record.status = OrderStatus.RIDER_ASSIGNED
            order.delivery_record.save()

        return Response(OrderSerializer(order, context={'request': request}).data)

    @action(detail=False, methods=['POST'], url_path='deliveries/(?P<order_id>[^/.]+)/pickup')
    def pickup_delivery(self, request, order_id=None):
        try:
            order = Order.objects.get(pk=order_id)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        order.status = OrderStatus.PICKED_UP
        order.save()

        if hasattr(order, 'delivery_record'):
            order.delivery_record.status = OrderStatus.PICKED_UP
            order.delivery_record.picked_up_at = timezone.now()
            order.delivery_record.save()

        return Response(OrderSerializer(order, context={'request': request}).data)

    @action(detail=False, methods=['POST'], url_path='deliveries/(?P<order_id>[^/.]+)/deliver')
    def deliver_order(self, request, order_id=None):
        try:
            order = Order.objects.get(pk=order_id)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        order.status = OrderStatus.DELIVERED
        order.save()

        if hasattr(order, 'delivery_record'):
            order.delivery_record.status = OrderStatus.DELIVERED
            order.delivery_record.delivered_at = timezone.now()
            order.delivery_record.save()

        if order.rider:
            order.rider.total_deliveries += 1
            order.rider.earnings += Decimal('150.00')
            order.rider.status = 'AVAILABLE'
            order.rider.save()

        return Response(OrderSerializer(order, context={'request': request}).data)

    @action(detail=True, methods=['POST'])
    def approve(self, request, pk=None):
        rider = self.get_object()
        rider.approved = True
        rider.status = 'AVAILABLE'
        rider.save()
        return Response(RiderSerializer(rider, context={'request': request}).data)

    @action(detail=True, methods=['POST'])
    def suspend(self, request, pk=None):
        rider = self.get_object()
        rider.status = 'SUSPENDED'
        rider.save()
        return Response(RiderSerializer(rider, context={'request': request}).data)

    @action(detail=True, methods=['POST'])
    def reactivate(self, request, pk=None):
        rider = self.get_object()
        rider.status = 'AVAILABLE'
        rider.save()
        return Response(RiderSerializer(rider, context={'request': request}).data)

    @action(detail=True, methods=['POST'])
    def reset_access(self, request, pk=None):
        rider = self.get_object()
        rider.user.set_password('rider123')
        rider.user.save()
        return Response({'success': True, 'message': 'Password reset to rider123'})

    @action(detail=True, methods=['GET'])
    def deliveries(self, request, pk=None):
        rider = self.get_object()
        orders = Order.objects.filter(rider=rider).order_by('-created_at')
        return Response(OrderSerializer(orders, many=True, context={'request': request}).data)

    @action(detail=True, methods=['GET'])
    def earnings(self, request, pk=None):
        rider = self.get_object()
        return Response({
            'total': float(rider.earnings),
            'deliveriesCount': rider.total_deliveries,
            'weekly': float(rider.earnings) * 0.4,
            'today': 450.00,
        })


# ─── Inventory ViewSet ──────────────────────────────────────────────────────

class InventoryViewSet(viewsets.ModelViewSet):
    queryset = Inventory.objects.all().order_by('item_name')
    serializer_class = InventorySerializer
    permission_classes = [IsAdminOrKitchen]

    def get_queryset(self):
        qs = super().get_queryset()
        category = self.request.query_params.get('category')
        status_param = self.request.query_params.get('status')
        search = self.request.query_params.get('search')

        if category and category.lower() != 'all':
            qs = qs.filter(category__iexact=category)
        if status_param and status_param.lower() != 'all':
            qs = qs.filter(status__iexact=status_param)
        if search:
            qs = qs.filter(item_name__icontains=search)

        return qs

    @action(detail=True, methods=['POST'])
    def add_stock(self, request, pk=None):
        inv = self.get_object()
        qty = int(request.data.get('quantity', 0))
        note = request.data.get('note', 'Restocked inventory')
        inv.quantity += qty
        inv.save()
        InventoryHistory.objects.create(inventory=inv, change_type='ADD', quantity=qty, reason=note)
        return Response(InventorySerializer(inv).data)

    @action(detail=True, methods=['POST'])
    def remove_stock(self, request, pk=None):
        inv = self.get_object()
        qty = int(request.data.get('quantity', 0))
        note = request.data.get('note', 'Stock used')
        inv.quantity = max(0, inv.quantity - qty)
        inv.save()
        InventoryHistory.objects.create(inventory=inv, change_type='REMOVE', quantity=qty, reason=note)
        return Response(InventorySerializer(inv).data)

    @action(detail=True, methods=['POST'])
    def adjust(self, request, pk=None):
        inv = self.get_object()
        qty = int(request.data.get('quantity', inv.quantity))
        reason = request.data.get('reason', 'Audit adjustment')
        diff = qty - inv.quantity
        inv.quantity = max(0, qty)
        inv.save()
        InventoryHistory.objects.create(inventory=inv, change_type='ADJUST', quantity=diff, reason=reason)
        return Response(InventorySerializer(inv).data)

    @action(detail=True, methods=['POST'])
    def waste(self, request, pk=None):
        inv = self.get_object()
        qty = int(request.data.get('quantity', 0))
        reason = request.data.get('reason', 'Spoilage/Waste')
        inv.quantity = max(0, inv.quantity - qty)
        inv.save()
        InventoryHistory.objects.create(inventory=inv, change_type='WASTE', quantity=qty, reason=reason)
        return Response(InventorySerializer(inv).data)

    @action(detail=True, methods=['GET'])
    def history(self, request, pk=None):
        inv = self.get_object()
        return Response(InventoryHistorySerializer(inv.history.all(), many=True).data)

    @action(detail=False, methods=['GET'])
    def summary(self, request):
        total_items = Inventory.objects.count()
        low_stock = Inventory.objects.filter(status='LOW_STOCK').count()
        out_of_stock = Inventory.objects.filter(status='OUT_OF_STOCK').count()
        total_value = sum(item.quantity * float(item.unit_cost) for item in Inventory.objects.all())
        return Response({
            'totalItems': total_items,
            'lowStock': low_stock,
            'outOfStock': out_of_stock,
            'totalInventoryValue': total_value
        })


# ─── Payments Endpoints ─────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def initiate_payment(request):
    order_id = request.data.get('order_id')
    phone_number = request.data.get('phone_number', '').strip()

    if not order_id:
        return Response({'error': 'Order ID is required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        order = Order.objects.get(pk=order_id)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

    checkout_id = f"ws_CO_{timezone.now().strftime('%d%m%Y%H%M%S')}_{str(uuid.uuid4())[:8]}"

    payment = Payment.objects.create(
        order=order,
        amount=order.total,
        method='MPESA',
        status='PENDING',
        phone_number=phone_number,
        checkout_request_id=checkout_id
    )

    return Response({
        'success': True,
        'message': f'STK push prompt sent to {phone_number}',
        'checkout_request_id': checkout_id,
        'payment_id': str(payment.id),
        'order_id': str(order.id)
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def payment_status(request, order_id):
    try:
        payment = Payment.objects.filter(order__id=order_id).order_by('-created_at').first()
        if not payment:
            return Response({
                'status': 'PENDING',
                'payment_status': 'pending',
                'order_status': 'pending',
                'message': 'Payment record not found yet',
            })

        # In sandbox without Daraja API keys configured, auto-confirm demo STK push after 3s
        if (
            payment.status == 'PENDING'
            and not getattr(settings, 'MPESA_CONSUMER_KEY', '')
            and (timezone.now() - payment.created_at).total_seconds() >= 3
        ):
            payment.status = 'COMPLETED'
            if not payment.mpesa_code:
                payment.mpesa_code = f"SBX{str(payment.id).replace('-', '')[:7].upper()}"
            payment.save()
            if payment.order.status == OrderStatus.PENDING:
                payment.order.status = OrderStatus.CONFIRMED
                payment.order.save()

        return Response({
            'status': payment.status,
            'payment_status': payment.status.lower(),
            'order_status': payment.order.status.lower(),
            'mpesa_code': payment.mpesa_code,
            'mpesa_receipt_number': payment.mpesa_code,
            'amount': float(payment.amount),
            'order_id': str(payment.order.id),
        })
    except Exception as e:
        return Response({'status': 'PENDING', 'payment_status': 'pending', 'error': str(e)})


@api_view(['POST'])
@permission_classes([AllowAny])
def retry_payment(request, order_id):
    return initiate_payment(request)


@api_view(['POST'])
@permission_classes([AllowAny])
def cancel_payment(request):
    return Response({'success': True, 'message': 'Payment cancelled'})


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def mpesa_callback(request):
    body = request.data
    try:
        stk_callback = body.get('Body', {}).get('stkCallback', {})
        result_code = stk_callback.get('ResultCode')
        checkout_id = stk_callback.get('CheckoutRequestID')

        payment = Payment.objects.filter(checkout_request_id=checkout_id).first()
        if payment:
            if result_code == 0:
                payment.status = 'COMPLETED'
                items = stk_callback.get('CallbackMetadata', {}).get('Item', [])
                for item in items:
                    if item.get('Name') == 'MpesaReceiptNumber':
                        payment.mpesa_code = item.get('Value', '')
                payment.save()

                payment.order.status = OrderStatus.CONFIRMED
                payment.order.save()
            else:
                payment.status = 'FAILED'
                payment.save()
    except Exception:
        pass

    return Response({'ResultCode': 0, 'ResultDesc': 'Accepted'})


# ─── Analytics ──────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAdminRole])
def analytics_stats(request):
    total_revenue = Order.objects.filter(status=OrderStatus.DELIVERED).aggregate(Sum('total'))['total__sum'] or Decimal('0.00')
    if total_revenue == 0:
        total_revenue = Order.objects.aggregate(Sum('total'))['total__sum'] or Decimal('0.00')

    total_orders = Order.objects.count()
    active_customers = Customer.objects.count()

    today_start = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)
    orders_today = Order.objects.filter(created_at__gte=today_start).count()

    top_products_qs = OrderItem.objects.values('product__name', 'product__price').annotate(
        total_sold=Sum('quantity'),
        revenue=Sum('unit_price')
    ).order_by('-total_sold')[:5]

    top_products = [
        {
            'name': item['product__name'] or 'Fish Item',
            'sold': item['total_sold'],
            'price': float(item['product__price'] or 0)
        } for item in top_products_qs
    ]

    return Response({
        'totalRevenue': float(total_revenue),
        'totalOrders': total_orders,
        'activeCustomers': active_customers,
        'ordersToday': orders_today,
        'averageOrderValue': float(total_revenue / total_orders) if total_orders > 0 else 0,
        'topProducts': top_products,
        'revenueGrowth': 12.5,
        'ordersGrowth': 8.4,
    })


# ─── Finance: Rider Payouts ─────────────────────────────────────────────────

class RiderPayoutViewSet(viewsets.ModelViewSet):
    queryset = RiderPayout.objects.select_related('rider__user').all().order_by('-created_at')
    serializer_class = RiderPayoutSerializer
    permission_classes = [IsAdminRole]


# ─── Loyalty ViewSet ────────────────────────────────────────────────────────

class LoyaltyViewSet(viewsets.ModelViewSet):
    queryset = Loyalty.objects.select_related('customer__user').all()
    serializer_class = LoyaltySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        role = str(getattr(user, 'role', '') or '').upper()
        if getattr(user, 'is_superuser', False) or role in (UserRole.ADMIN, UserRole.SUPER_ADMIN):
            return qs
        return qs.filter(customer__user=user)


# ─── Promotions ViewSet ─────────────────────────────────────────────────────

class PromotionViewSet(viewsets.ModelViewSet):
    queryset = Promotion.objects.all().order_by('-created_at')
    serializer_class = PromotionSerializer

    def get_permissions(self):
        if self.action == 'validate_code':
            return [AllowAny()]
        return [IsAdminRole()]

    @action(detail=False, methods=['POST'])
    def validate_code(self, request):
        code = request.data.get('code', '').strip().upper()
        amount = Decimal(str(request.data.get('amount', '0')))

        promo = Promotion.objects.filter(code__iexact=code, is_active=True).first()
        if not promo:
            return Response({'valid': False, 'message': 'Invalid or expired promotion code'}, status=status.HTTP_400_BAD_REQUEST)

        if promo.min_order > 0 and amount < promo.min_order:
            return Response({'valid': False, 'message': f'Minimum order of KES {promo.min_order} required for this promo.'}, status=status.HTTP_400_BAD_REQUEST)

        discount = Decimal('0.00')
        if promo.discount_type == 'PERCENTAGE':
            discount = (amount * promo.discount_value) / Decimal('100.00')
            if promo.max_discount > 0:
                discount = min(discount, promo.max_discount)
        else:
            discount = promo.discount_value

        return Response({
            'valid': True,
            'discount': float(discount),
            'code': promo.code,
            'title': promo.title
        })


# ─── Support Tickets ViewSet ────────────────────────────────────────────────

class SupportTicketViewSet(viewsets.ModelViewSet):
    queryset = SupportTicket.objects.all().order_by('-created_at')
    serializer_class = SupportTicketSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsAdminRole()]


# ─── Audit Logs ViewSet ─────────────────────────────────────────────────────

class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all().order_by('-timestamp')
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdminRole]
