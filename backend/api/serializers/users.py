from rest_framework import serializers
from ..models import (
    Product, Order, Customer, PaymentTransaction,
    Kitchen, KitchenStaff, Rider, RiderLocation,
    Delivery, DeliveryZone, InventoryItem, InventoryTransaction,
    AuditLog, UserProfile,
)




class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = '__all__'
        read_only_fields = ('id', 'total_orders', 'total_spent', 'created_at', 'updated_at')


# ── Step 3 serializers ────────────────────────────────────────────────────────

class RiderSerializer(serializers.ModelSerializer):
    email = serializers.SerializerMethodField(read_only=True)
    name = serializers.SerializerMethodField(read_only=True)
    phone = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Rider
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

    def get_email(self, obj):
        return obj.profile.user.email if obj.profile else None

    def get_name(self, obj):
        return obj.profile.user.get_full_name() if obj.profile else None

    def get_phone(self, obj):
        return obj.profile.phone if obj.profile else None

