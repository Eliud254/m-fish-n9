from django.core.management.base import BaseCommand
from api.models import Product


class Command(BaseCommand):
    help = 'Initialize default products data'

    def handle(self, *args, **options):
        products = [
            {
                'id': 'fried-fish-1',
                'name': 'Fried Fish',
                'description': 'Whole fish fried to perfection with our signature spice blend',
                'price': 500,
                'image': '/fried-tilapia.jpg',
                'category': 'fried-fish',
                'popular': True,
                'stock': 50,
            },
            {
                'id': 'fried-omena-1',
                'name': 'Fried Omena',
                'description': 'Fresh omena (silver cyprinid) fried to crispy perfection. KSh 200 per container',
                'price': 200,
                'image': '/mfish-box-1.jpg',
                'category': 'fried-omena',
                'popular': True,
                'stock': 40,
            },
            {
                'id': 'fresh-omena-1',
                'name': 'Fresh Omena',
                'description': 'Freshly caught omena, cleaned and ready to cook. KSh 150 per container',
                'price': 150,
                'image': '/mfish-box-2.jpg',
                'category': 'fresh-omena',
                'popular': True,
                'stock': 60,
            },
            {
                'id': 'fried-fillet-1',
                'name': 'Fried Fillet',
                'description': 'Tender fish fillets fried to golden perfection',
                'price': 500,
                'image': '/mfish-box-3.jpg',
                'category': 'fried-fillet',
                'popular': True,
                'stock': 45,
            },
        ]

        for product_data in products:
            product, created = Product.objects.get_or_create(
                id=product_data['id'],
                defaults=product_data
            )
            if created:
                self.stdout.write(
                    self.style.SUCCESS(f'Created product: {product.name}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'Product already exists: {product.name}')
                )

        self.stdout.write(
            self.style.SUCCESS('Successfully initialized default products!')
        )
