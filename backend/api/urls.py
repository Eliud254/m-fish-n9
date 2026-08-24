from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    ProductViewSet, OrderViewSet, CustomerViewSet, AnalyticsViewSet,
    KitchenViewSet, RiderViewSet, PromotionViewSet, RiderPayoutViewSet,
    AuditLogViewSet, PaymentTransactionViewSet, LoyaltyAccountViewSet, SupportTicketViewSet,
)
from .views.payments import initiate_payment, check_payment_status, MpesaCallbackView, retry_payment, cancel_payment
from .views.auth import admin_token_obtain, staff_token_obtain, me, logout, token_refresh

router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'customers', CustomerViewSet, basename='customer')
router.register(r'analytics', AnalyticsViewSet, basename='analytics')
router.register(r'kitchens', KitchenViewSet, basename='kitchen')
router.register(r'riders', RiderViewSet, basename='rider')
router.register(r'promotions', PromotionViewSet, basename='promotion')
router.register(r'rider-payouts', RiderPayoutViewSet, basename='rider-payout')
router.register(r'audit-logs', AuditLogViewSet, basename='audit-log')
router.register(r'payment-transactions', PaymentTransactionViewSet, basename='payment-transaction')
router.register(r'loyalty', LoyaltyAccountViewSet, basename='loyalty')
router.register(r'support-tickets', SupportTicketViewSet, basename='support-ticket')

urlpatterns = [
    path('', include(router.urls)),

    # ── Authentication ──────────────────────────────────────────────────────
    # Admin login (role=ADMIN only)
    path('auth/token/', admin_token_obtain, name='auth-token-obtain'),
    # Kitchen / rider login (role=KITCHEN_STAFF or RIDER)
    path('auth/staff-token/', staff_token_obtain, name='auth-staff-token-obtain'),
    # Token refresh (standard SimpleJWT)
    path('auth/token/refresh/', token_refresh, name='auth-token-refresh'),
    # Current user info
    path('auth/me/', me, name='auth-me'),
    # Logout (client-side; server just confirms)
    path('auth/logout/', logout, name='auth-logout'),

    # ── Payment ─────────────────────────────────────────────────────────────
    path('payments/initiate/', initiate_payment, name='initiate-payment'),
    path('payments/status/<str:order_id>/', check_payment_status, name='check-payment-status'),
    path('payments/retry/<str:order_id>/', retry_payment, name='retry-payment'),
    path('payments/cancel/<str:order_id>/', cancel_payment, name='cancel-payment'),
    path('payments/mpesa-callback/', MpesaCallbackView.as_view(), name='mpesa-callback'),
]
