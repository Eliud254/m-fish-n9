from django.contrib import admin
from .models import (
    User, Customer, Kitchen, Rider, Product,
    Order, OrderItem, Payment, Delivery,
    Inventory, InventoryHistory, RiderPayout,
    Loyalty, Promotion, SupportTicket, AuditLog
)

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('email', 'name', 'role', 'phone', 'is_active', 'is_staff', 'created_at')
    search_fields = ('email', 'name', 'phone')
    list_filter = ('role', 'is_active', 'is_staff')

@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ('user', 'city', 'county', 'created_at')
    search_fields = ('user__name', 'user__email')

@admin.register(Kitchen)
class KitchenAdmin(admin.ModelAdmin):
    list_display = ('name', 'status', 'open_time', 'close_time', 'city')
    list_filter = ('status',)

@admin.register(Rider)
class RiderAdmin(admin.ModelAdmin):
    list_display = ('user', 'status', 'is_online', 'vehicle_type', 'plate_number', 'rating', 'earnings')
    list_filter = ('status', 'is_online', 'approved')

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer', 'status', 'total', 'delivery_fee', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('id', 'customer__user__name', 'customer__user__email')
    inlines = [OrderItemInline]

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'stock', 'is_available', 'popular', 'featured')
    list_filter = ('category', 'is_available', 'popular', 'featured')
    search_fields = ('name', 'description')

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('id', 'order', 'amount', 'method', 'status', 'mpesa_code', 'created_at')
    list_filter = ('status', 'method')

@admin.register(Inventory)
class InventoryAdmin(admin.ModelAdmin):
    list_display = ('item_name', 'category', 'quantity', 'unit', 'status', 'unit_cost')
    list_filter = ('category', 'status')

@admin.register(RiderPayout)
class RiderPayoutAdmin(admin.ModelAdmin):
    list_display = ('rider', 'amount', 'status', 'payment_method', 'created_at')
    list_filter = ('status', 'payment_method')

@admin.register(Promotion)
class PromotionAdmin(admin.ModelAdmin):
    list_display = ('code', 'title', 'discount_type', 'discount_value', 'is_active', 'usage_count')
    list_filter = ('is_active', 'discount_type')

@admin.register(SupportTicket)
class SupportTicketAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer_name', 'subject', 'priority', 'status', 'created_at')
    list_filter = ('priority', 'status')

@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('user_name', 'action', 'ip_address', 'timestamp')
    search_fields = ('user_name', 'action', 'details')
