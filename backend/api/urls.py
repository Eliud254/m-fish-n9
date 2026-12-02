from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    login_view, staff_token_view, register_view, me_view,
    ProductViewSet, menu_daily, menu_featured, menu_list_by_type,
    menu_update_availability, menu_set_featured, menu_reorder, menu_create_promotion,
    OrderViewSet, CustomerViewSet, KitchenViewSet, RiderViewSet,
    InventoryViewSet, initiate_payment, payment_status, retry_payment,
    cancel_payment, mpesa_callback, analytics_stats, RiderPayoutViewSet,
    LoyaltyViewSet, PromotionViewSet, SupportTicketViewSet, AuditLogViewSet
)

router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'customers', CustomerViewSet, basename='customer')
router.register(r'kitchens', KitchenViewSet, basename='kitchen')
router.register(r'riders', RiderViewSet, basename='rider')
router.register(r'inventory', InventoryViewSet, basename='inventory')
router.register(r'rider-payouts', RiderPayoutViewSet, basename='rider-payout')
router.register(r'loyalty', LoyaltyViewSet, basename='loyalty')
router.register(r'promotions', PromotionViewSet, basename='promotion')
router.register(r'support-tickets', SupportTicketViewSet, basename='support-ticket')
router.register(r'audit-logs', AuditLogViewSet, basename='audit-log')

urlpatterns = [
    # Auth endpoints
    path('auth/token/', login_view, name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/staff-token/', staff_token_view, name='staff_token'),
    path('auth/register/', register_view, name='register'),
    path('auth/me/', me_view, name='me'),

    # Menu specific endpoints
    path('menu/', menu_list_by_type, name='menu_by_type'),
    path('menu/daily/', menu_daily, name='menu_daily'),
    path('menu/featured/', menu_featured, name='menu_featured'),
    path('menu/<uuid:pk>/availability/', menu_update_availability, name='menu_availability'),
    path('menu/<uuid:pk>/featured/', menu_set_featured, name='menu_featured_update'),
    path('menu/reorder/', menu_reorder, name='menu_reorder'),
    path('menu/promotions/', menu_create_promotion, name='menu_promotions'),

    # Payments endpoints
    path('payments/initiate/', initiate_payment, name='initiate_payment'),
    path('payments/status/<uuid:order_id>/', payment_status, name='payment_status'),
    path('payments/retry/<uuid:order_id>/', retry_payment, name='retry_payment'),
    path('payments/cancel/', cancel_payment, name='cancel_payment'),
    path('payments/mpesa-callback/', mpesa_callback, name='mpesa_callback'),

    # Analytics endpoints
    path('analytics/stats/', analytics_stats, name='analytics_stats'),

    # Router endpoints
    path('', include(router.urls)),
]
