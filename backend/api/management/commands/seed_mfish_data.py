from django.core.management.base import BaseCommand, CommandError
from django.contrib.auth.models import User
from django.contrib.auth import get_user_model
from django.conf import settings
from decimal import Decimal
import secrets
import string
from api.models import (
    Product, Customer, Order, DeliveryZone, Kitchen, KitchenStaff, Rider, UserProfile, Delivery
)


def _random_password(length=20):
    """Generate a cryptographically strong random password."""
    alphabet = string.ascii_letters + string.digits + string.punctuation
    # Ensure at least one of each required character class
    pwd = [
        secrets.choice(string.ascii_uppercase),
        secrets.choice(string.ascii_lowercase),
        secrets.choice(string.digits),
        secrets.choice('!@#$%^&*()-_=+'),
    ]
    pwd += [secrets.choice(alphabet) for _ in range(length - 4)]
    secrets.SystemRandom().shuffle(pwd)
    return ''.join(pwd)


class Command(BaseCommand):
    help = 'Seed initial products, users, roles, kitchens, and sample orders for M-Fish'

    def handle(self, *args, **options):
        # ————————————————————————————————————————————————————————————
        # SAFETY GUARD: refuse to run in production
        # ————————————————————————————————————————————————————————————
        if not settings.DEBUG:
            raise CommandError(
                "seed_mfish_data refuses to run when DEBUG=False. "
                "This command is for development/staging only. "
                "Aborting to protect production data."
            )
        self.stdout.write(self.style.WARNING(
            'DEBUG mode detected — seeding development data. '
            'NEVER run this against a production database.'
        ))
        self.stdout.write(self.style.SUCCESS('Starting M-Fish database seeding...'))

        # 1. Delivery Zone & Kitchen
        zone, _ = DeliveryZone.objects.get_or_create(
            name='Nairobi Metro',
            defaults={
                'description': 'Nairobi Metropolitan Delivery Area',
                'fee': Decimal('100.00'),
                'is_active': True,
            }
        )

        kitchen, _ = Kitchen.objects.get_or_create(
            name='Nairobi Central Kitchen',
            defaults={
                'address': 'Mombasa Road, Industrial Area, Nairobi',
                'phone': '+254700000001',
                'zone': zone,
                'is_active': True,
            }
        )
        self.stdout.write(self.style.SUCCESS(f'Kitchen ready: {kitchen.name}'))

        # 2. Products
        products_data = [
            {
                'id': 'p1',
                'name': 'Whole Tilapia Wet Fry',
                'description': 'Fresh Lake Victoria tilapia simmered in fresh tomatoes, onions, garlic and coriander. Served piping hot with ugali.',
                'price': Decimal('650.00'),
                'image': '/fish_ugali.jpg',
                'category': 'fried-fish',
                'popular': True,
                'stock': 45,
            },
            {
                'id': 'p2',
                'name': 'Whole Tilapia Dry Fry',
                'description': 'Crispy deep-fried whole tilapia seasoned with traditional spices and sea salt.',
                'price': Decimal('600.00'),
                'image': '/fish_ugali.jpg',
                'category': 'fried-fish',
                'popular': False,
                'stock': 38,
            },
            {
                'id': 'p3',
                'name': 'Deep Fried Fish & Chips',
                'description': 'Golden crispy fish fillet served with thick cut French fries and homemade tartar sauce.',
                'price': Decimal('700.00'),
                'image': '/fish_chips.jpg',
                'category': 'fried-fillet',
                'popular': True,
                'stock': 50,
            },
            {
                'id': 'p4',
                'name': 'Fried Fish & Soft Chapati',
                'description': 'Succulent fish fry served with soft flaky layer chapatis and spicy kachumbari.',
                'price': Decimal('600.00'),
                'image': '/fish_wrap.jpg',
                'category': 'fried-fillet',
                'popular': False,
                'stock': 30,
            },
            {
                'id': 'p5',
                'name': 'Fish & Coconut Rice',
                'description': 'Coastal-style fish curry in rich coconut cream served with fragrant basmati coconut rice.',
                'price': Decimal('750.00'),
                'image': '/coastal_rice.jpg',
                'category': 'fried-fillet',
                'popular': True,
                'stock': 25,
            },
            {
                'id': 'p6',
                'name': 'Crispy Omena & Soft Chapati',
                'description': 'Spiced Lake Victoria Omena sautéed with onions and bell peppers served with 2 hot chapatis.',
                'price': Decimal('450.00'),
                'image': '/fish_burger.jpg',
                'category': 'fried-omena',
                'popular': False,
                'stock': 40,
            },
            {
                'id': 'p7',
                'name': 'm-FISH Seafood Burger',
                'description': 'Crispy fish patty with melted cheddar, lettuce and tangy house sauce on a toasted brioche bun.',
                'price': Decimal('550.00'),
                'image': '/fish_burger.jpg',
                'category': 'fried-fillet',
                'popular': False,
                'stock': 40,
            },
            {
                'id': 'p8',
                'name': 'm-FISH Seafood Pizza',
                'description': 'Hand-tossed pizza topped with smoked fish flakes, mozzarella, bell peppers and sweet corn.',
                'price': Decimal('1200.00'),
                'image': '/fish_pizza.jpg',
                'category': 'fried-fillet',
                'popular': False,
                'stock': 20,
            },
            {
                'id': 'p9',
                'name': 'Lake Victoria Whole Fish Platter',
                'description': 'Large jumbo whole Tilapia with ugali, chips, extra kachumbari & tartar dip.',
                'price': Decimal('1200.00'),
                'image': '/fish_platter.jpg',
                'category': 'platters',
                'popular': True,
                'stock': 25,
            },
            {
                'id': 'p10',
                'name': 'Grilled Fish Family Platter',
                'description': 'Whole grilled tilapia, 2 fillet portions, coconut rice, fries, ugali, kachumbari and soda.',
                'price': Decimal('2400.00'),
                'image': '/fish_platter.jpg',
                'category': 'platters',
                'popular': True,
                'stock': 15,
            },
            {
                'id': 'p11',
                'name': 'Smoked Salmon & Fresh Salad',
                'description': 'Artisanal cold-smoked salmon slices over crisp garden greens and lemon dressing.',
                'price': Decimal('850.00'),
                'image': '/fish_pizza.jpg',
                'category': 'fried-fillet',
                'popular': False,
                'stock': 30,
            },
            {
                'id': 'p12',
                'name': 'Crispy Fried Omena & Ugali',
                'description': 'Sun-dried Lake Victoria omena deep fried with onions, green pepper and spices.',
                'price': Decimal('350.00'),
                'image': '/fried-tilapia.jpg',
                'category': 'fried-omena',
                'popular': True,
                'stock': 60,
            },
            {
                'id': 'p13',
                'name': 'Fresh Lake Victoria Omena',
                'description': 'Freshly harvested whole omena ready for home cooking or wet fry preparation.',
                'price': Decimal('300.00'),
                'image': '/fried-tilapia.jpg',
                'category': 'fresh-omena',
                'popular': False,
                'stock': 80,
            },
            {
                'id': 'p14',
                'name': 'Grilled Nile Perch Fillet',
                'description': 'Tender boneless Nile Perch fillet seasoned with lemon herb butter.',
                'price': Decimal('850.00'),
                'image': '/fish_chips.jpg',
                'category': 'fried-fillet',
                'popular': True,
                'stock': 25,
            },
            {
                'id': 'p15',
                'name': 'Fresh Mango Juice',
                'description': '100% freshly squeezed passion and mango nectar without added sugar.',
                'price': Decimal('150.00'),
                'image': '/coastal_rice.jpg',
                'category': 'drinks',
                'popular': False,
                'stock': 100,
            },
            {
                'id': 'p16',
                'name': 'Fresh Passion Juice',
                'description': 'Refreshing tropical passion fruit juice served chilled.',
                'price': Decimal('150.00'),
                'image': '/coastal_rice.jpg',
                'category': 'drinks',
                'popular': False,
                'stock': 100,
            },
            {
                'id': 'p17',
                'name': 'Dawa Special (Ginger, Lime & Honey)',
                'description': 'Traditional Kenyan immunity tonic made with fresh ginger root, lime juice and organic honey.',
                'price': Decimal('200.00'),
                'image': '/coastal_rice.jpg',
                'category': 'drinks',
                'popular': False,
                'stock': 75,
            },
            {
                'id': 'p18',
                'name': 'Coca-Cola 500ml',
                'description': 'Ice-cold classic Coca-Cola PET bottle.',
                'price': Decimal('80.00'),
                'image': '/coastal_rice.jpg',
                'category': 'drinks',
                'popular': False,
                'stock': 150,
            },
            {
                'id': 'prod-fried-fish',
                'name': 'Deep Fried Tilapia',
                'description': 'Freshly caught Lake Victoria Tilapia deep fried to golden perfection, served with lemon wedges.',
                'price': Decimal('500.00'),
                'image': '/images/fried-fish.jpg',
                'category': 'fried-fish',
                'popular': True,
                'stock': 50,
            },
            {
                'id': 'prod-fried-omena',
                'name': 'Crispy Fried Omena',
                'description': 'Seasoned Lake Victoria Silver Cyprinid (Omena) pan-fried with onions, tomatoes, and herbs.',
                'price': Decimal('200.00'),
                'image': '/images/fried-omena.jpg',
                'category': 'fried-omena',
                'popular': True,
                'stock': 100,
            },
            {
                'id': 'prod-fresh-omena',
                'name': 'Fresh Sun-Dried Omena',
                'description': 'Clean, sun-dried Lake Victoria Omena, ready for home cooking or wet frying.',
                'price': Decimal('150.00'),
                'image': '/images/fresh-omena.jpg',
                'category': 'fresh-omena',
                'popular': False,
                'stock': 150,
            },
            {
                'id': 'prod-fried-fillet',
                'name': 'Crispy Nile Perch Fillet',
                'description': 'Boneless Nile Perch fillet coated in spiced breadcrumbs and fried crisp.',
                'price': Decimal('500.00'),
                'image': '/images/fried-fillet.jpg',
                'category': 'fried-fillet',
                'popular': True,
                'stock': 40,
            },
        ]

        for pdata in products_data:
            product, created = Product.objects.update_or_create(
                id=pdata['id'],
                defaults=pdata
            )
            action = 'Created' if created else 'Updated'
            self.stdout.write(self.style.SUCCESS(f'{action} product: {product.name} (KES {product.price})'))

        # 3. User Accounts & Roles
        # Admin User
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@mfish.com',
                'first_name': 'System',
                'last_name': 'Admin',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        admin_password = 'admin123'
        admin_user.set_password(admin_password)
        admin_user.save()
        admin_profile = admin_user.profile
        admin_profile.role = UserProfile.ROLE_ADMIN
        admin_profile.phone = '+254700000999'
        admin_profile.save()
        self.stdout.write(self.style.SUCCESS(
            f'Admin account ready: admin@mfish.com'
        ))
        self.stdout.write(self.style.WARNING(
            f'  -> Admin password (save this now, it will not be shown again): {admin_password}'
        ))

        # Kitchen Staff User
        kstaff_user, created = User.objects.get_or_create(
            username='kitchen_staff',
            defaults={
                'email': 'kitchen@mfish.com',
                'first_name': 'Chef',
                'last_name': 'Maina',
                'is_staff': True,
            }
        )
        kstaff_password = 'kitchen123'
        kstaff_user.set_password(kstaff_password)
        kstaff_user.save()
        kstaff_profile = kstaff_user.profile
        kstaff_profile.role = UserProfile.ROLE_KITCHEN_STAFF
        kstaff_profile.phone = '+254700000888'
        kstaff_profile.save()
        KitchenStaff.objects.get_or_create(
            profile=kstaff_profile,
            defaults={'kitchen': kitchen, 'is_active': True}
        )
        self.stdout.write(self.style.SUCCESS('Kitchen Staff account ready: kitchen@mfish.com'))
        self.stdout.write(self.style.WARNING(
            f'  -> Kitchen staff password: {kstaff_password}'
        ))

        # Rider User
        rider_user, created = User.objects.get_or_create(
            username='rider_user',
            defaults={
                'email': 'rider@mfish.com',
                'first_name': 'Otieno',
                'last_name': 'Rider',
                'is_staff': False,
            }
        )
        rider_password = 'rider123'
        rider_user.set_password(rider_password)
        rider_user.save()
        rider_profile = rider_user.profile
        rider_profile.role = UserProfile.ROLE_RIDER
        rider_profile.phone = '+254700000777'
        rider_profile.save()
        rider_obj, _ = Rider.objects.get_or_create(
            profile=rider_profile,
            defaults={
                'vehicle_type': Rider.VEHICLE_MOTORBIKE,
                'vehicle_plate': 'KMDF 123X',
                'is_online': True,
                'is_active': True,
            }
        )
        self.stdout.write(self.style.SUCCESS('Rider account ready: rider@mfish.com'))
        self.stdout.write(self.style.WARNING(
            f'  -> Rider password: {rider_password}'
        ))

        # Customer User
        cust_user, created = User.objects.get_or_create(
            username='customer_user',
            defaults={
                'email': 'customer@mfish.com',
                'first_name': 'Jane',
                'last_name': 'Wanjiku',
            }
        )
        cust_password = 'customer123'
        cust_user.set_password(cust_password)
        cust_user.save()
        cust_profile = cust_user.profile
        cust_profile.role = UserProfile.ROLE_CUSTOMER
        cust_profile.phone = '+254712345678'
        cust_profile.save()
        self.stdout.write(self.style.SUCCESS('Customer account ready: customer@mfish.com'))
        self.stdout.write(self.style.WARNING(
            f'  -> Customer password: {cust_password}'
        ))

        Customer.objects.update_or_create(
            id='cust-001',
            defaults={
                'name': 'Jane Wanjiku',
                'email': 'customer@mfish.com',
                'phone': '+254712345678',
                'address': 'Westlands, Nairobi',
                'total_orders': 3,
                'total_spent': Decimal('2200.00'),
            }
        )

        # 4. Sample Orders across lifecycles
        orders_sample = [
            {
                'id': 'ORD-100001',
                'customer': 'Jane Wanjiku',
                'email': 'customer@mfish.com',
                'phone': '+254712345678',
                'items': [{'id': 'prod-fried-fish', 'name': 'Deep Fried Tilapia', 'quantity': 2, 'price': 500}],
                'subtotal': Decimal('1000.00'),
                'delivery_fee': Decimal('100.00'),
                'total': Decimal('1100.00'),
                'status': 'pending',
                'payment_status': 'completed',
                'address': 'Westlands, Ring Road, Nairobi',
                'delivery_zone': 'Nairobi Metro',
                'payment_method': 'mpesa',
                'assigned_kitchen': kitchen,
            },
            {
                'id': 'ORD-100002',
                'customer': 'Kevin Omondi',
                'email': 'kevin@example.com',
                'phone': '+254722334455',
                'items': [
                    {'id': 'prod-fried-fillet', 'name': 'Crispy Nile Perch Fillet', 'quantity': 1, 'price': 500},
                    {'id': 'prod-fried-omena', 'name': 'Crispy Fried Omena', 'quantity': 1, 'price': 200},
                ],
                'subtotal': Decimal('700.00'),
                'delivery_fee': Decimal('100.00'),
                'total': Decimal('800.00'),
                'status': 'preparing',
                'payment_status': 'completed',
                'address': 'Kilimani, Argwings Kodhek Rd, Nairobi',
                'delivery_zone': 'Nairobi Metro',
                'payment_method': 'mpesa',
                'assigned_kitchen': kitchen,
            },
            {
                'id': 'ORD-100003',
                'customer': 'Mary Muthoni',
                'email': 'mary@example.com',
                'phone': '+254733445566',
                'items': [{'id': 'prod-fried-fish', 'name': 'Deep Fried Tilapia', 'quantity': 1, 'price': 500}],
                'subtotal': Decimal('500.00'),
                'delivery_fee': Decimal('100.00'),
                'total': Decimal('600.00'),
                'status': 'ready_for_pickup',
                'payment_status': 'completed',
                'address': 'Kasarani, Thika Road, Nairobi',
                'delivery_zone': 'Nairobi Metro',
                'payment_method': 'mpesa',
                'assigned_kitchen': kitchen,
            },
            {
                'id': 'ORD-100004',
                'customer': 'Brian Kipchumba',
                'email': 'brian@example.com',
                'phone': '+254744556677',
                'items': [{'id': 'prod-fresh-omena', 'name': 'Fresh Sun-Dried Omena', 'quantity': 2, 'price': 150}],
                'subtotal': Decimal('300.00'),
                'delivery_fee': Decimal('100.00'),
                'total': Decimal('400.00'),
                'status': 'out_for_delivery',
                'payment_status': 'completed',
                'address': 'Parklands, 4th Parklands Ave, Nairobi',
                'delivery_zone': 'Nairobi Metro',
                'payment_method': 'mpesa',
                'assigned_kitchen': kitchen,
                'assigned_rider': rider_obj,
            },
        ]

        for odata in orders_sample:
            order, created = Order.objects.update_or_create(
                id=odata['id'],
                defaults=odata
            )
            action = 'Created' if created else 'Updated'
            self.stdout.write(self.style.SUCCESS(f'{action} order #{order.id} [{order.status}]'))

            # Create delivery entry for out_for_delivery order
            if order.status == 'out_for_delivery' and order.assigned_rider:
                Delivery.objects.get_or_create(
                    order=order,
                    defaults={
                        'rider': order.assigned_rider,
                        'status': Delivery.STATUS_EN_ROUTE_TO_CUSTOMER,
                        'confirmation_code': '1234',
                    }
                )

        self.stdout.write(self.style.SUCCESS('Successfully seeded all M-Fish data!'))
