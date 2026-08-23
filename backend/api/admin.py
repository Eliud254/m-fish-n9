from django.contrib import admin
from .models import (
    Product, Order, Customer, PaymentTransaction, UserProfile,
    # Step 3 models
    DeliveryZone, Kitchen, KitchenStaff,
    Rider, RiderLocation, Delivery,
    InventoryItem, InventoryTransaction, AuditLog,
)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'stock', 'popular', 'created_at')
    list_filter = ('category', 'popular')
    search_fields = ('name', 'description')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer', 'phone', 'total', 'status', 'payment_status', 'payment_method', 'assigned_kitchen', 'date')
    list_filter = ('status', 'payment_status', 'payment_method', 'date')
    search_fields = ('id', 'customer', 'phone', 'email')
    readonly_fields = ('id', 'created_at', 'updated_at', 'date')
    autocomplete_fields = []
    raw_id_fields = ('assigned_kitchen', 'assigned_rider')


@admin.register(PaymentTransaction)
class PaymentTransactionAdmin(admin.ModelAdmin):
    list_display = ('id', 'order', 'phone_number', 'amount', 'status', 'mpesa_receipt_number', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('id', 'order__id', 'phone_number', 'mpesa_receipt_number', 'checkout_request_id')
    readonly_fields = ('id', 'created_at', 'updated_at', 'raw_response', 'callback_metadata')


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'email', 'total_orders', 'total_spent')
    search_fields = ('name', 'phone', 'email')
    readonly_fields = ('total_orders', 'total_spent', 'created_at', 'updated_at')


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'phone', 'is_active', 'created_at')
    list_filter = ('role', 'is_active')
    search_fields = ('user__email', 'user__username', 'phone')
    raw_id_fields = ('user',)


# ── Step 3 models ────────────────────────────────────────────────────────────

@admin.register(DeliveryZone)
class DeliveryZoneAdmin(admin.ModelAdmin):
    list_display = ('name', 'fee', 'is_active', 'created_at')
    list_filter = ('is_active',)
    search_fields = ('name',)


@admin.register(Kitchen)
class KitchenAdmin(admin.ModelAdmin):
    list_display = ('name', 'zone', 'phone', 'is_active', 'created_at')
    list_filter = ('is_active', 'zone')
    search_fields = ('name', 'address', 'phone')


@admin.register(KitchenStaff)
class KitchenStaffAdmin(admin.ModelAdmin):
    list_display = ('profile', 'kitchen', 'is_active', 'created_at')
    list_filter = ('is_active', 'kitchen')
    raw_id_fields = ('profile',)


@admin.register(Rider)
class RiderAdmin(admin.ModelAdmin):
    list_display = ('profile', 'vehicle_type', 'vehicle_plate', 'is_online', 'is_active', 'created_at')
    list_filter = ('vehicle_type', 'is_online', 'is_active')
    raw_id_fields = ('profile',)


@admin.register(RiderLocation)
class RiderLocationAdmin(admin.ModelAdmin):
    list_display = ('rider', 'latitude', 'longitude', 'accuracy', 'recorded_at')
    list_filter = ('rider',)
    readonly_fields = ('recorded_at',)


@admin.register(Delivery)
class DeliveryAdmin(admin.ModelAdmin):
    list_display = ('id', 'order', 'rider', 'status', 'assigned_at', 'delivered_at')
    list_filter = ('status',)
    search_fields = ('order__id',)
    readonly_fields = ('created_at', 'updated_at')
    raw_id_fields = ('order', 'rider')


@admin.register(InventoryItem)
class InventoryItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'kitchen', 'quantity', 'unit', 'reorder_threshold', 'is_active')
    list_filter = ('kitchen', 'is_active')
    search_fields = ('name',)


@admin.register(InventoryTransaction)
class InventoryTransactionAdmin(admin.ModelAdmin):
    list_display = ('item', 'transaction_type', 'quantity_change', 'quantity_after', 'performed_by', 'created_at')
    list_filter = ('transaction_type',)
    readonly_fields = ('created_at',)
    raw_id_fields = ('item', 'order', 'performed_by')


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('created_at', 'actor', 'action', 'resource_type', 'resource_id')
    list_filter = ('action', 'resource_type')
    search_fields = ('actor__email', 'resource_id', 'notes')
    readonly_fields = ('actor', 'action', 'resource_type', 'resource_id', 'before', 'after',
                       'ip_address', 'user_agent', 'notes', 'created_at')

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
