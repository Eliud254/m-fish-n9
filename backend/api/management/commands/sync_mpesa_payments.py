import logging
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from api.models import PaymentTransaction, Order
from api.services import MpesaSTKPushService

logger = logging.getLogger(__name__)

class Command(BaseCommand):
    help = 'Sweeps stuck M-Pesa payments and updates their statuses by querying Daraja API'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Run without modifying the database',
        )

    def handle(self, *args, **options):
        dry_run = options['dry_run']
        now = timezone.now()
        timeout_threshold = now - timedelta(minutes=5)
        abandon_threshold = now - timedelta(hours=24)

        stuck_txns = PaymentTransaction.objects.filter(
            status__in=['initiated', 'pending'],
            created_at__lte=timeout_threshold
        )

        if not stuck_txns.exists():
            self.stdout.write(self.style.SUCCESS("No stuck payments found."))
            return

        mpesa_service = MpesaSTKPushService()
        processed_count = 0

        for txn in stuck_txns:
            self.stdout.write(f"Processing TXN {txn.id} for Order {txn.order_id}...")

            if txn.created_at <= abandon_threshold:
                self.stdout.write(self.style.WARNING(f"  -> Transaction {txn.id} abandoned (older than 24h). Marking failed."))
                if not dry_run:
                    txn.status = 'failed'
                    txn.result_description = "Abandoned timeout"
                    txn.save()
                    order = txn.order
                    order.payment_status = 'failed'
                    order.transition_to(Order.STATUS_PAYMENT_FAILED, notes="Payment failed: Abandoned timeout")
                processed_count += 1
                continue

            if not txn.checkout_request_id:
                self.stdout.write(self.style.ERROR(f"  -> Transaction {txn.id} missing checkout_request_id."))
                continue

            try:
                result = mpesa_service.query_stk_status(txn.checkout_request_id)
                if not result.get('success'):
                    self.stdout.write(self.style.ERROR(f"  -> Daraja query failed: {result.get('error')}"))
                    continue

                res_code = str(result.get('result_code', ''))
                if res_code == '0':
                    self.stdout.write(self.style.SUCCESS(f"  -> Payment was successful (Receipt: {result.get('raw_response', {}).get('MpesaReceiptNumber')})"))
                    if not dry_run:
                        txn.status = 'completed'
                        txn.mpesa_receipt_number = result.get('raw_response', {}).get('MpesaReceiptNumber')
                        txn.save()
                        order = txn.order
                        order.payment_status = 'completed'
                        order.transition_to(Order.STATUS_CONFIRMED, notes="Payment confirmed via background sync sweep")
                elif res_code and res_code != '0':
                    desc = result.get('result_description', 'Failed')
                    self.stdout.write(self.style.WARNING(f"  -> Payment failed: {desc}"))
                    if not dry_run:
                        txn.status = 'failed'
                        txn.result_description = desc
                        txn.save()
                        order = txn.order
                        order.payment_status = 'failed'
                        order.transition_to(Order.STATUS_PAYMENT_FAILED, notes=f"STK Push failed (background sync): {desc}")
                
                processed_count += 1

            except Exception as e:
                self.stdout.write(self.style.ERROR(f"  -> Exception while processing {txn.id}: {str(e)}"))

        self.stdout.write(self.style.SUCCESS(f"Finished sweeping. Processed {processed_count} stuck transactions."))
