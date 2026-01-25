from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProductViewSet, OrderViewSet, CustomerViewSet, AnalyticsViewSet
from .payment_views import initiate_payment, check_payment_status, MpesaCallbackView

router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'customers', CustomerViewSet, basename='customer')
router.register(r'analytics', AnalyticsViewSet, basename='analytics')

urlpatterns = [
    path('', include(router.urls)),
    # Payment endpoints
    path('payments/initiate/', initiate_payment, name='initiate-payment'),
    path('payments/status/<str:order_id>/', check_payment_status, name='check-payment-status'),
    path('payments/mpesa-callback/', MpesaCallbackView.as_view(), name='mpesa-callback'),
]
