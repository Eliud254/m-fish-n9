from django.core.management.base import BaseCommand
from api.models import Order, Customer, Delivery

class Command(BaseCommand):
    help = 'Clear all dummy/sample orders, deliveries, and customer records from the database'

    def handle(self, *args, **options):
        self.stdout.write('Starting dummy data cleanup...')

        # 1. Delete Deliveries
        delivery_count, _ = Delivery.objects.all().delete()
        self.stdout.write(self.style.SUCCESS(f'Deleted {delivery_count} delivery record(s).'))

        # 2. Delete Orders
        order_count, _ = Order.objects.all().delete()
        self.stdout.write(self.style.SUCCESS(f'Deleted {order_count} order record(s).'))

        # 3. Delete Customers (retaining base user profiles)
        customer_count, _ = Customer.objects.all().delete()
        self.stdout.write(self.style.SUCCESS(f'Deleted {customer_count} customer record(s).'))

        self.stdout.write(self.style.SUCCESS('Successfully cleared all dummy orders, deliveries, and customer data!'))
