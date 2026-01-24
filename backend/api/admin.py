from django.contrib import admin
from .models import Product, Order, Customer


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'stock', 'popular', 'created_at')
    list_filter = ('category', 'popular')
    search_fields = ('name', 'description')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer', 'phone', 'total', 'status', 'date')
    list_filter = ('status', 'payment_method', 'date')
    search_fields = ('id', 'customer', 'phone', 'email')
    readonly_fields = ('id', 'created_at', 'updated_at')


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'email', 'total_orders', 'total_spent')
    search_fields = ('name', 'phone', 'email')
    readonly_fields = ('total_orders', 'total_spent', 'created_at', 'updated_at')
