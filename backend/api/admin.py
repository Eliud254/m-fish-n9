from django.contrib import admin
from .models import Product, Order, Customer, PaymentTransaction, PaymentTransaction


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'stock', 'popular', 'created_at')
    list_filter = ('category', 'popular')
    search_fields = ('name', 'description')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer', 'phone', 'total', 'status', 'payment_status', 'payment_method', 'date')
    list_filter = ('status', 'payment_status', 'payment_method', 'date')
    search_fields = ('id', 'customer', 'phone', 'email')
    readonly_fields = ('id', 'created_at', 'updated_at', 'date')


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
