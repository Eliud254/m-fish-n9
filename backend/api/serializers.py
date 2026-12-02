from rest_framework import serializers
from .models import (
    User, Customer, Kitchen, Rider, Product,
    Order, OrderItem, Payment, Delivery,
    Inventory, InventoryHistory, RiderPayout,
    Loyalty, Promotion, SupportTicket, AuditLog
)

class UserSerializer(serializers.ModelSerializer):
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'phone', 'role', 'created_at', 'createdAt']


class CustomerSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    defaultAddress = serializers.SerializerMethodField()

    class Meta:
        model = Customer
        fields = ['id', 'user', 'street', 'city', 'county', 'country', 'lat', 'lon', 'defaultAddress', 'created_at']

    def get_defaultAddress(self, obj):
        return obj.defaultAddress


class KitchenSerializer(serializers.ModelSerializer):
    address = serializers.SerializerMethodField()
    operatingHours = serializers.SerializerMethodField()

    class Meta:
        model = Kitchen
        fields = ['id', 'name', 'address', 'status', 'operatingHours', 'created_at']

    def get_address(self, obj):
        return obj.address

    def get_operatingHours(self, obj):
        return obj.operatingHours


class RiderSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    isOnline = serializers.BooleanField(source='is_online', required=False)
    currentLocation = serializers.SerializerMethodField()

    class Meta:
        model = Rider
        fields = [
            'id', 'user', 'is_online', 'isOnline', 'currentLocation',
            'status', 'vehicle_type', 'plate_number', 'date_of_birth',
            'national_id', 'street_address', 'city', 'postal_code',
            'delivery_zone', 'availability', 'vehicle_make_model',
            'vehicle_year', 'vehicle_color', 'license_number',
            'license_expiry', 'insurance_provider', 'emergency_contact_name',
            'emergency_contact_phone', 'payout_method', 'payout_account',
            'has_thermal_bag', 'background_check_consent', 'terms_accepted',
            'total_deliveries', 'earnings', 'rating', 'approved', 'created_at'
        ]

    def get_currentLocation(self, obj):
        return obj.currentLocation


class ProductSerializer(serializers.ModelSerializer):
    isAvailable = serializers.BooleanField(source='is_available', required=False)
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'price', 'image', 'category',
            'is_available', 'isAvailable', 'stock', 'popular', 'featured',
            'order_index', 'created_at', 'updated_at'
        ]

    def get_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return obj.image_url or '/fried-tilapia.jpg'


class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.UUIDField(write_only=True, required=False)
    unitPrice = serializers.DecimalField(source='unit_price', max_digits=10, decimal_places=2, required=False)
    prepStyle = serializers.CharField(source='prep_style', required=False, allow_blank=True)

    class Meta:
        model = OrderItem
        fields = [
            'id', 'product', 'product_id', 'quantity',
            'unit_price', 'unitPrice', 'prep_style', 'prepStyle'
        ]


class OrderSerializer(serializers.ModelSerializer):
    customer = CustomerSerializer(read_only=True)
    kitchen = KitchenSerializer(read_only=True)
    rider = RiderSerializer(read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)
    deliveryAddress = serializers.JSONField(source='delivery_address', required=False)
    deliveryFee = serializers.DecimalField(source='delivery_fee', max_digits=10, decimal_places=2, required=False)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    updatedAt = serializers.DateTimeField(source='updated_at', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'customer', 'kitchen', 'rider', 'items', 'status',
            'delivery_address', 'deliveryAddress', 'total', 'delivery_fee',
            'deliveryFee', 'notes', 'cancellation_reason', 'created_at',
            'createdAt', 'updated_at', 'updatedAt'
        ]


class PaymentSerializer(serializers.ModelSerializer):
    order_id = serializers.UUIDField(source='order.id', read_only=True)
    mpesaCode = serializers.CharField(source='mpesa_code', read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'order_id', 'amount', 'method', 'status',
            'mpesa_code', 'mpesaCode', 'phone_number',
            'checkout_request_id', 'created_at', 'createdAt'
        ]


class DeliverySerializer(serializers.ModelSerializer):
    order = OrderSerializer(read_only=True)
    rider = RiderSerializer(read_only=True)

    class Meta:
        model = Delivery
        fields = '__all__'


class InventoryHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = InventoryHistory
        fields = '__all__'


class InventorySerializer(serializers.ModelSerializer):
    history = InventoryHistorySerializer(many=True, read_only=True)

    class Meta:
        model = Inventory
        fields = '__all__'


class RiderPayoutSerializer(serializers.ModelSerializer):
    rider_name = serializers.CharField(source='rider.user.name', read_only=True)
    rider_phone = serializers.CharField(source='rider.user.phone', read_only=True)

    class Meta:
        model = RiderPayout
        fields = [
            'id', 'rider', 'rider_name', 'rider_phone', 'amount',
            'status', 'payment_method', 'orders_count', 'created_at'
        ]


class LoyaltySerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.user.name', read_only=True)
    customer_email = serializers.CharField(source='customer.user.email', read_only=True)

    class Meta:
        model = Loyalty
        fields = [
            'id', 'customer', 'customer_name', 'customer_email',
            'points', 'tier', 'history', 'updated_at'
        ]


class PromotionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promotion
        fields = '__all__'


class SupportTicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = '__all__'


class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLog
        fields = '__all__'
