from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Q, Sum, Count
from django.utils import timezone
from datetime import datetime, timedelta
import os
import uuid
from .models import Product, Order, Customer
from .serializers import ProductSerializer, OrderSerializer, CustomerSerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    lookup_field = 'id'

    def get_queryset(self):
        queryset = Product.objects.all()
        category = self.request.query_params.get('category', None)
        search = self.request.query_params.get('search', None)

        if category and category != 'all':
            queryset = queryset.filter(category=category)

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )

        return queryset

    def create(self, request, *args, **kwargs):
        """Handle product creation with optional image file upload"""
        try:
            # Handle FormData (file upload) or JSON
            if request.FILES:
                data = {}
                # Extract form fields from request.POST (FormData)
                data['name'] = request.POST.get('name', '')
                data['description'] = request.POST.get('description', '')
                data['price'] = request.POST.get('price', '0')
                data['category'] = request.POST.get('category', '')
                data['stock'] = request.POST.get('stock', '0')
                data['popular'] = request.POST.get('popular', 'false').lower() == 'true'
                
                # Handle image file upload
                if 'image_file' in request.FILES:
                    image_file = request.FILES['image_file']
                    # Generate unique filename
                    file_ext = os.path.splitext(image_file.name)[1]
                    filename = f"products/{uuid.uuid4()}{file_ext}"
                    
                    # Save file to media directory
                    from django.conf import settings
                    media_path = os.path.join(settings.MEDIA_ROOT, filename)
                    os.makedirs(os.path.dirname(media_path), exist_ok=True)
                    
                    with open(media_path, 'wb+') as destination:
                        for chunk in image_file.chunks():
                            destination.write(chunk)
                    
                    # Set image URL to the uploaded file path
                    data['image'] = f"/media/{filename}"
                else:
                    data['image'] = ''
            else:
                # Handle JSON data
                data = request.data.copy()
            
            # Generate product ID if not provided
            if 'id' not in data or not data.get('id'):
                data['id'] = f"{data.get('category', 'product')}-{int(timezone.now().timestamp() * 1000)}"
            
            serializer = self.get_serializer(data=data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response(
                {'error': str(e), 'detail': 'Failed to create product'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def update(self, request, *args, **kwargs):
        """Handle product update with optional image file upload"""
        try:
            partial = kwargs.pop('partial', False)
            instance = self.get_object()
            
            # Handle FormData (file upload) or JSON
            if request.FILES:
                data = {}
                # Extract form fields from request.POST (FormData)
                data['name'] = request.POST.get('name', instance.name)
                data['description'] = request.POST.get('description', instance.description)
                data['price'] = request.POST.get('price', str(instance.price))
                data['category'] = request.POST.get('category', instance.category)
                data['stock'] = request.POST.get('stock', str(instance.stock))
                data['popular'] = request.POST.get('popular', str(instance.popular)).lower() == 'true'
                
                # Handle image file upload
                if 'image_file' in request.FILES:
                    image_file = request.FILES['image_file']
                    # Generate unique filename
                    file_ext = os.path.splitext(image_file.name)[1]
                    filename = f"products/{uuid.uuid4()}{file_ext}"
                    
                    # Save file to media directory
                    from django.conf import settings
                    media_path = os.path.join(settings.MEDIA_ROOT, filename)
                    os.makedirs(os.path.dirname(media_path), exist_ok=True)
                    
                    with open(media_path, 'wb+') as destination:
                        for chunk in image_file.chunks():
                            destination.write(chunk)
                    
                    # Set image URL to the uploaded file path
                    data['image'] = f"/media/{filename}"
                else:
                    # Keep existing image if no new file uploaded
                    data['image'] = instance.image
            else:
                # Handle JSON data
                data = request.data.copy()
            
            serializer = self.get_serializer(instance, data=data, partial=partial)
            serializer.is_valid(raise_exception=True)
            self.perform_update(serializer)
            return Response(serializer.data)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response(
                {'error': str(e), 'detail': 'Failed to update product'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    lookup_field = 'id'

    def get_queryset(self):
        queryset = Order.objects.all()
        status_filter = self.request.query_params.get('status', None)
        search = self.request.query_params.get('search', None)

        if status_filter and status_filter != 'all':
            queryset = queryset.filter(status=status_filter)

        if search:
            queryset = queryset.filter(
                Q(customer__icontains=search) |
                Q(email__icontains=search) |
                Q(phone__icontains=search) |
                Q(id__icontains=search)
            )

        return queryset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Generate order ID
        order_id = f"ORD-{int(timezone.now().timestamp() * 1000) % 1000000:06d}"

        # Create order
        order = serializer.save(id=order_id)

        # Update or create customer
        customer, created = Customer.objects.get_or_create(
            phone=order.phone,
            defaults={
                'id': f"customer-{int(timezone.now().timestamp() * 1000)}",
                'name': order.customer,
                'email': order.email,
                'address': order.address,
                'total_orders': 1,
                'total_spent': order.total,
            }
        )

        if not created:
            customer.total_orders += 1
            customer.total_spent += order.total
            customer.name = order.customer
            if order.email:
                customer.email = order.email
            if order.address:
                customer.address = order.address
            customer.save()

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    @action(detail=True, methods=['put'])
    def update_status(self, request, id=None):
        order = self.get_object()
        new_status = request.data.get('status')

        if new_status not in dict(Order.STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )

        order.status = new_status
        order.save()

        serializer = self.get_serializer(order)
        return Response(serializer.data)


class CustomerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    lookup_field = 'id'

    def get_queryset(self):
        queryset = Customer.objects.all()
        search = self.request.query_params.get('search', None)

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(email__icontains=search) |
                Q(phone__icontains=search)
            )

        return queryset


class AnalyticsViewSet(viewsets.ViewSet):
    @action(detail=False, methods=['get'])
    def stats(self, request):
        orders = Order.objects.all()
        products = Product.objects.all()
        customers = Customer.objects.all()

        # Revenue calculations
        total_revenue = orders.filter(status='completed').aggregate(
            total=Sum('total')
        )['total'] or 0

        today = timezone.now().date()
        today_revenue = orders.filter(
            date__date=today,
            status='completed'
        ).aggregate(total=Sum('total'))['total'] or 0

        this_month_start = today.replace(day=1)
        this_month_revenue = orders.filter(
            date__gte=this_month_start,
            status='completed'
        ).aggregate(total=Sum('total'))['total'] or 0

        last_month_start = (this_month_start - timedelta(days=1)).replace(day=1)
        last_month_end = this_month_start - timedelta(days=1)
        last_month_revenue = orders.filter(
            date__gte=last_month_start,
            date__lte=last_month_end,
            status='completed'
        ).aggregate(total=Sum('total'))['total'] or 0

        revenue_growth = 0
        if last_month_revenue > 0:
            revenue_growth = ((this_month_revenue - last_month_revenue) / last_month_revenue) * 100

        # Order statistics
        total_orders = orders.count()
        pending_orders = orders.filter(status='pending').count()
        processing_orders = orders.filter(status='processing').count()
        completed_orders = orders.filter(status='completed').count()
        today_orders = orders.filter(date__date=today).count()
        this_month_orders = orders.filter(date__gte=this_month_start).count()
        last_month_orders = orders.filter(
            date__gte=last_month_start,
            date__lte=last_month_end
        ).count()

        order_growth = 0
        if last_month_orders > 0:
            order_growth = ((this_month_orders - last_month_orders) / last_month_orders) * 100

        # Customer statistics
        total_customers = customers.count()
        new_customers_this_month = customers.filter(
            created_at__gte=this_month_start
        ).count()

        # Top products
        from collections import defaultdict
        product_sales = defaultdict(lambda: {'name': '', 'sales': 0, 'revenue': 0})

        for order in orders.filter(status='completed'):
            for item in order.items:
                product_name = item.get('name', '')
                quantity = item.get('quantity', 0)
                price = float(item.get('price', 0))

                product_sales[product_name]['name'] = product_name
                product_sales[product_name]['sales'] += quantity
                product_sales[product_name]['revenue'] += price * quantity

        top_products = sorted(
            product_sales.values(),
            key=lambda x: x['revenue'],
            reverse=True
        )[:5]

        return Response({
            'revenue': {
                'total': float(total_revenue),
                'today': float(today_revenue),
                'thisMonth': float(this_month_revenue),
                'lastMonth': float(last_month_revenue),
                'growth': round(revenue_growth, 2)
            },
            'orders': {
                'total': total_orders,
                'pending': pending_orders,
                'processing': processing_orders,
                'completed': completed_orders,
                'today': today_orders,
                'thisMonth': this_month_orders,
                'lastMonth': last_month_orders,
                'growth': round(order_growth, 2)
            },
            'customers': {
                'total': total_customers,
                'newThisMonth': new_customers_this_month
            },
            'topProducts': top_products
        })
