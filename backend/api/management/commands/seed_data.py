from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils import timezone
from api.models import (
    User, Customer, Kitchen, Rider, Product,
    Order, OrderItem, Payment, Delivery,
    Inventory, InventoryHistory, Promotion,
    Loyalty, SupportTicket, AuditLog,
    UserRole, OrderStatus
)

class Command(BaseCommand):
    help = 'Seeds initial users, kitchen, products, inventory, and promotions'

    def handle(self, *args, **options):
        self.stdout.write('Seeding M-Fish database...')

        # 1. Admin User
        admin_user, _ = User.objects.get_or_create(
            email='admin@mfish.com',
            defaults={
                'name': 'System Administrator',
                'phone': '+254711000001',
                'role': UserRole.ADMIN,
                'is_staff': True,
                'is_superuser': True,
            }
        )
        admin_user.set_password('admin123')
        admin_user.save()
        self.stdout.write('Created admin user: admin@mfish.com (admin123)')

        # 2. Kitchen Staff User
        kitchen_user, _ = User.objects.get_or_create(
            email='kitchen_staff',
            defaults={
                'name': 'Chef Otieno',
                'phone': '+254711000002',
                'role': UserRole.KITCHEN_STAFF,
                'is_staff': True,
            }
        )
        kitchen_user.set_password('kitchen123')
        kitchen_user.save()
        self.stdout.write('Created kitchen staff user: kitchen_staff (kitchen123)')

        # 3. Rider User & Profile
        rider_user, _ = User.objects.get_or_create(
            email='rider_user',
            defaults={
                'name': 'Kiprono Rider',
                'phone': '+254711000003',
                'role': UserRole.RIDER,
                'is_staff': False,
            }
        )
        rider_user.set_password('rider123')
        rider_user.save()

        rider, _ = Rider.objects.get_or_create(
            user=rider_user,
            defaults={
                'is_online': True,
                'status': 'AVAILABLE',
                'lat': -1.286389,
                'lon': 36.817223,
                'vehicle_type': 'TVS HLX 150',
                'plate_number': 'KMDG 456Y',
                'total_deliveries': 24,
                'earnings': Decimal('3600.00'),
                'rating': 4.95,
                'approved': True,
            }
        )
        self.stdout.write('Created rider user: rider_user (rider123)')

        # 4. Customer User & Profile
        customer_user, _ = User.objects.get_or_create(
            email='customer@mfish.com',
            defaults={
                'name': 'Alice Wambui',
                'phone': '+254711000004',
                'role': UserRole.CUSTOMER,
            }
        )
        customer_user.set_password('customer123')
        customer_user.save()

        customer, _ = Customer.objects.get_or_create(
            user=customer_user,
            defaults={
                'street': 'Westlands Ring Road, Apt 4B',
                'city': 'Nairobi',
                'county': 'Nairobi',
                'country': 'Kenya',
                'lat': -1.2680,
                'lon': 36.8040,
            }
        )
        Loyalty.objects.get_or_create(
            customer=customer,
            defaults={'points': 150, 'tier': 'SILVER'}
        )
        self.stdout.write('Created customer user: customer@mfish.com (customer123)')

        # 5. Kitchen Hub
        kitchen, _ = Kitchen.objects.get_or_create(
            name='M-Fish Central Kitchen (Nairobi CBD)',
            defaults={
                'street': 'Kenyatta Avenue, Fish Hub Plaza',
                'city': 'Nairobi',
                'county': 'Nairobi',
                'country': 'Kenya',
                'lat': -1.286389,
                'lon': 36.817223,
                'status': 'OPEN',
                'open_time': '08:00',
                'close_time': '22:00',
            }
        )

        # 6. Sample Products
        products_data = [
            {
                'name': 'Deep Fried Tilapia (Large)',
                'description': 'Crispy golden fried whole Lake Victoria Tilapia served with traditional kachumbari and lime.',
                'price': Decimal('850.00'),
                'category': 'Fried Fish',
                'image_url': '/fried-tilapia.jpg',
                'stock': 45,
                'popular': True,
                'featured': True,
                'order_index': 1,
            },
            {
                'name': 'Wet Fry Tilapia with Ugali',
                'description': 'Succulent fresh tilapia stewed in fresh tomatoes, onions, garlic and local herbs.',
                'price': Decimal('950.00'),
                'category': 'Wet Fry',
                'image_url': '/fried-tilapia.jpg',
                'stock': 30,
                'popular': True,
                'featured': True,
                'order_index': 2,
            },
            {
                'name': 'Coconut Swahili Fish Curry',
                'description': 'Tender fish fillets simmered in rich spiced Swahili coastal coconut cream curry.',
                'price': Decimal('1100.00'),
                'category': 'Curry & Stews',
                'image_url': '/fried-tilapia.jpg',
                'stock': 25,
                'popular': True,
                'featured': True,
                'order_index': 3,
            },
            {
                'name': 'Crispy Nile Perch Fillet',
                'description': 'Boneless fresh Nile Perch strips coated in herb crumbs and lightly fried to perfection.',
                'price': Decimal('750.00'),
                'category': 'Fillets',
                'image_url': '/fried-tilapia.jpg',
                'stock': 40,
                'popular': False,
                'featured': False,
                'order_index': 4,
            },
            {
                'name': 'Lake Delicacy Omena Fry',
                'description': 'Sun-dried Silver Cyprinid (Omena) pan-seared with sweet onions, green peppers and chillies.',
                'price': Decimal('450.00'),
                'category': 'Lake Specials',
                'image_url': '/fried-tilapia.jpg',
                'stock': 60,
                'popular': False,
                'featured': False,
                'order_index': 5,
            },
            {
                'name': 'Smoked Catfish Stew',
                'description': 'Traditional fire-smoked catfish prepared in authentic thick vegetable broth.',
                'price': Decimal('650.00'),
                'category': 'Smoked Fish',
                'image_url': '/fried-tilapia.jpg',
                'stock': 20,
                'popular': False,
                'featured': False,
                'order_index': 6,
            },
            {
                'name': 'Kids Fish Fingers & Fries',
                'description': 'Crispy panko-breaded tilapia fingers served with golden potato chips and tartar dip.',
                'price': Decimal('550.00'),
                'category': 'Kids & Snacks',
                'image_url': '/fried-tilapia.jpg',
                'stock': 50,
                'popular': False,
                'featured': False,
                'order_index': 7,
            },
            {
                'name': 'Family Samaki Platter Feast',
                'description': '1 Whole Fried Tilapia, 1 Wet Fry, 500g Nile Perch Fillets, 2 Ugali, Sukuma Wiki and Kachumbari.',
                'price': Decimal('2200.00'),
                'category': 'Platters',
                'image_url': '/fried-tilapia.jpg',
                'stock': 15,
                'popular': True,
                'featured': True,
                'order_index': 8,
            },
        ]

        created_products = []
        for p in products_data:
            prod, _ = Product.objects.get_or_create(
                name=p['name'],
                defaults=p
            )
            created_products.append(prod)

            # Corresponding Inventory
            inv, _ = Inventory.objects.get_or_create(
                product=prod,
                defaults={
                    'item_name': prod.name,
                    'category': prod.category,
                    'quantity': prod.stock,
                    'unit': 'portions',
                    'min_threshold': 10,
                    'unit_cost': prod.price * Decimal('0.55'),
                }
            )

        self.stdout.write(f'Created {len(created_products)} products with inventory.')

        # 7. Promotions
        promos = [
            {
                'code': 'WELCOME10',
                'title': '10% Off First Fish Order',
                'description': 'Enjoy 10% discount on your first order with us',
                'discount_type': 'PERCENTAGE',
                'discount_value': Decimal('10.00'),
                'min_order': Decimal('500.00'),
                'max_discount': Decimal('300.00'),
            },
            {
                'code': 'FISHFRIDAY',
                'title': 'Fish Friday Special KES 200 Off',
                'description': 'Flat KES 200 discount for orders over KES 1000 on Fridays',
                'discount_type': 'FIXED',
                'discount_value': Decimal('200.00'),
                'min_order': Decimal('1000.00'),
                'max_discount': Decimal('200.00'),
            },
        ]
        for pr in promos:
            Promotion.objects.get_or_create(code=pr['code'], defaults=pr)

        # 8. Sample Completed Order
        if created_products:
            sample_order, created = Order.objects.get_or_create(
                customer=customer,
                kitchen=kitchen,
                status=OrderStatus.DELIVERED,
                defaults={
                    'delivery_address': customer.defaultAddress,
                    'total': Decimal('1800.00'),
                    'delivery_fee': Decimal('100.00'),
                    'notes': 'Extra kachumbari please',
                    'rider': rider,
                }
            )
            if created:
                p1 = created_products[0]
                p2 = created_products[1]
                OrderItem.objects.create(order=sample_order, product=p1, quantity=1, unit_price=p1.price, prep_style='Deep Fried')
                OrderItem.objects.create(order=sample_order, product=p2, quantity=1, unit_price=p2.price, prep_style='Wet Fry with Gravy')

                Payment.objects.create(
                    order=sample_order,
                    amount=sample_order.total,
                    method='MPESA',
                    status='COMPLETED',
                    mpesa_code='QK88912KLM',
                    phone_number='+254711000004'
                )

                Delivery.objects.create(
                    order=sample_order,
                    rider=rider,
                    pickup_location=kitchen.address,
                    delivery_location=customer.defaultAddress,
                    status=OrderStatus.DELIVERED,
                    picked_up_at=timezone.now() - timezone.timedelta(hours=2),
                    delivered_at=timezone.now() - timezone.timedelta(hours=1, minutes=20)
                )

        # 9. Sample Audit Log
        AuditLog.objects.create(
            user=admin_user,
            user_name=admin_user.name,
            action='System Initialized',
            details='Database successfully migrated and seeded with initial catalogue and staff credentials',
            ip_address='127.0.0.1'
        )

        self.stdout.write(self.style.SUCCESS('Successfully seeded M-Fish backend!'))
