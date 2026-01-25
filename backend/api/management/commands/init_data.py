from django.core.management.base import BaseCommand
from api.models import Product


class Command(BaseCommand):
    help = 'Initialize default products data'

    def handle(self, *args, **options):
        # No default products - admin should add products through the dashboard
        # This command is kept for future use if needed
        self.stdout.write(
            self.style.SUCCESS('No default products initialized. Please add products through the admin dashboard.')
        )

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
