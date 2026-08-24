from rest_framework import serializers
from ..models import (
    Product, Order, Customer, PaymentTransaction,
    Kitchen, KitchenStaff, Rider, RiderLocation,
    Delivery, DeliveryZone, InventoryItem, InventoryTransaction,
    AuditLog, UserProfile, Promotion, RiderPayout, LoyaltyAccount, SupportTicket,
)




class ProductSerializer(serializers.ModelSerializer):
    id = serializers.CharField(required=False, allow_blank=True)
    image = serializers.CharField(required=False, allow_blank=True, default='')

    class Meta:
        model = Product
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

class OrderItemSerializer(serializers.Serializer):
    name = serializers.CharField()
    quantity = serializers.IntegerField()
    price = serializers.DecimalField(max_digits=10, decimal_places=2)

class OrderSerializer(serializers.ModelSerializer):
    items = serializers.JSONField()
    # Expose kitchen/rider as IDs in write operations; include names for reads
    assigned_kitchen_name = serializers.SerializerMethodField(read_only=True)
    assigned_rider_name = serializers.SerializerMethodField(read_only=True)
    mpesa_receipt_number = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at', 'date')

    def get_assigned_kitchen_name(self, obj):
        return obj.assigned_kitchen.name if obj.assigned_kitchen else None

    def get_assigned_rider_name(self, obj):
        if obj.assigned_rider and obj.assigned_rider.profile:
            return obj.assigned_rider.profile.user.get_full_name()
        return None

    def get_mpesa_receipt_number(self, obj):
        txn = obj.transactions.filter(status='completed').order_by('-created_at').first()
        return txn.mpesa_receipt_number if txn else None

    def validate_items(self, value):
        if not isinstance(value, list) or len(value) == 0:
            raise serializers.ValidationError("Items must be a non-empty list")
        return value

class DeliveryZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliveryZone
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

class KitchenSerializer(serializers.ModelSerializer):
    zone_name = serializers.SerializerMethodField(read_only=True)
    active_order_count = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Kitchen
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

    def get_zone_name(self, obj):
        return obj.zone.name if obj.zone else None

    def get_active_order_count(self, obj):
        return obj.orders.filter(
            status__in=[
                Order.STATUS_CONFIRMED,
                Order.STATUS_ACCEPTED,
                Order.STATUS_PREPARING,
                Order.STATUS_READY_FOR_PICKUP,
            ]
        ).count()

class RiderLocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = RiderLocation
        fields = '__all__'
        read_only_fields = ('recorded_at',)

class DeliverySerializer(serializers.ModelSerializer):
    rider_name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Delivery
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

    def get_rider_name(self, obj):
        if obj.rider and obj.rider.profile:
            return obj.rider.profile.user.get_full_name()
        return None

class InventoryItemSerializer(serializers.ModelSerializer):
    is_low_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = InventoryItem
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

class InventoryTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = InventoryTransaction
        fields = '__all__'
        read_only_fields = ('created_at',)

class AuditLogSerializer(serializers.ModelSerializer):
    actor_email = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = AuditLog
        fields = '__all__'
        read_only_fields = ('created_at',)

    def get_actor_email(self, obj):
        return obj.actor.email if obj.actor else 'system'

class PromotionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promotion
        fields = '__all__'
        read_only_fields = ('created_at',)

class RiderPayoutSerializer(serializers.ModelSerializer):
    class Meta:
        model = RiderPayout
        fields = '__all__'
        read_only_fields = ('created_at',)

class PaymentTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentTransaction
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

class LoyaltyAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = LoyaltyAccount
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

class SupportTicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')



