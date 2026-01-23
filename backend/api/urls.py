from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'example', views.ExampleViewSet, basename='example')

app_name = 'api'

urlpatterns = [
    path('', include(router.urls)),
]
