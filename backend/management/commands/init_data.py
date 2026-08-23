from django.core.management import call_command
from django.core.management.base import BaseCommand

class Command(BaseCommand):
    help = 'Initialize default products and seed data'

    def handle(self, *args, **options):
        call_command('seed_mfish_data')

