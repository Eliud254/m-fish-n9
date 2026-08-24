from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver




class Product(models.Model):
    CATEGORY_CHOICES = [
        ('fried-fish', 'Fried Fish'),
        ('fried-omena', 'Fried Omena'),
        ('fresh-omena', 'Fresh Omena'),
        ('fried-fillet', 'Fried Fillet'),
    ]

    id = models.CharField(max_length=100, primary_key=True)
    name = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.CharField(max_length=500)
    category = models.CharField(max_length=100)
    popular = models.BooleanField(default=False)
    stock = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.name

class Order(models.Model):
    # ------------------------------------------------------------------ #
    # Full lifecycle from docs/architecture/order-flow.md                 #
    # IMPORTANT: frontend depends on 'pending','processing','completed',  #
    # 'cancelled' — keep those values; add new values alongside them.     #
    # ------------------------------------------------------------------ #
    STATUS_PENDING = 'pending'
    STATUS_PAYMENT_PENDING = 'payment_pending'
    STATUS_CONFIRMED = 'confirmed'
    STATUS_ACCEPTED = 'accepted'
    STATUS_PREPARING = 'preparing'
    STATUS_READY_FOR_PICKUP = 'ready_for_pickup'
    STATUS_RIDER_ASSIGNED = 'rider_assigned'
    STATUS_PICKED_UP = 'picked_up'
    STATUS_OUT_FOR_DELIVERY = 'out_for_delivery'
    STATUS_DELIVERED = 'delivered'
    STATUS_CANCELLED = 'cancelled'
    # Exception states (Step 6)
    STATUS_PAYMENT_FAILED = 'payment_failed'
    STATUS_REFUNDED = 'refunded'
    STATUS_PARTIALLY_REFUNDED = 'partially_refunded'
    # Legacy aliases kept so existing admin-web code ('processing','completed') still matches
    STATUS_PROCESSING = 'processing'  # maps to 'confirmed' in UI display
    STATUS_COMPLETED = 'completed'    # terminal success (same as DELIVERED for backwards compat)

    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_PAYMENT_PENDING, 'Payment Pending'),
        (STATUS_CONFIRMED, 'Confirmed'),
        (STATUS_ACCEPTED, 'Kitchen Accepted'),
        (STATUS_PREPARING, 'Preparing'),
        (STATUS_READY_FOR_PICKUP, 'Ready for Pickup'),
        (STATUS_RIDER_ASSIGNED, 'Rider Assigned'),
        (STATUS_PICKED_UP, 'Picked Up'),
        (STATUS_OUT_FOR_DELIVERY, 'Out for Delivery'),
        (STATUS_DELIVERED, 'Delivered'),
        (STATUS_CANCELLED, 'Cancelled'),
        (STATUS_PAYMENT_FAILED, 'Payment Failed'),
        (STATUS_REFUNDED, 'Refunded'),
        (STATUS_PARTIALLY_REFUNDED, 'Partially Refunded'),
        # Legacy values
        ('processing', 'Processing (legacy)'),
        ('completed', 'Completed (legacy)'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('mpesa', 'M-Pesa'),
        ('card', 'Credit/Debit Card'),
        ('cash', 'Cash on Delivery'),
    ]

    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('initiated', 'Payment Initiated'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    ]

    id = models.CharField(max_length=50, primary_key=True)
    customer = models.CharField(max_length=200)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=20)
    items = models.JSONField()  # List of order items
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_fee = models.DecimalField(max_digits=10, decimal_places=2)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')
    date = models.DateTimeField(auto_now_add=True)
    address = models.TextField()
    delivery_zone = models.CharField(max_length=100, blank=True, null=True)
    delivery_instructions = models.TextField(blank=True, null=True)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, default='mpesa')
    # Kitchen and rider are FK references (string-based to handle forward refs)
    # assigned_kitchen replaces the old CharField; nullable so orders can exist
    # without a kitchen assignment. A default kitchen is seeded by the
    # seed_kitchen management command; the app NEVER hardcodes a kitchen ID.
    assigned_kitchen = models.ForeignKey(
        'Kitchen',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='orders',
    )
    assigned_rider = models.ForeignKey(
        'Rider',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='orders',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    ALLOWED_TRANSITIONS = {
        STATUS_PENDING: {STATUS_PAYMENT_PENDING, STATUS_CONFIRMED, STATUS_CANCELLED, STATUS_PAYMENT_FAILED, STATUS_PROCESSING},
        STATUS_PAYMENT_PENDING: {STATUS_CONFIRMED, STATUS_PAYMENT_FAILED, STATUS_CANCELLED, STATUS_PROCESSING},
        STATUS_CONFIRMED: {STATUS_ACCEPTED, STATUS_CANCELLED, STATUS_REFUNDED},
        STATUS_PROCESSING: {STATUS_ACCEPTED, STATUS_CANCELLED, STATUS_REFUNDED},
        STATUS_ACCEPTED: {STATUS_PREPARING, STATUS_CANCELLED, STATUS_REFUNDED},
        STATUS_PREPARING: {STATUS_READY_FOR_PICKUP, STATUS_CANCELLED, STATUS_REFUNDED},
        STATUS_READY_FOR_PICKUP: {STATUS_RIDER_ASSIGNED, STATUS_PICKED_UP, STATUS_OUT_FOR_DELIVERY, STATUS_CANCELLED, STATUS_REFUNDED},
        STATUS_RIDER_ASSIGNED: {STATUS_PICKED_UP, STATUS_OUT_FOR_DELIVERY, STATUS_CANCELLED},
        STATUS_PICKED_UP: {STATUS_OUT_FOR_DELIVERY, STATUS_DELIVERED, STATUS_COMPLETED},
        STATUS_OUT_FOR_DELIVERY: {STATUS_DELIVERED, STATUS_COMPLETED},
        STATUS_DELIVERED: {STATUS_COMPLETED, STATUS_REFUNDED, STATUS_PARTIALLY_REFUNDED},
        STATUS_COMPLETED: {STATUS_REFUNDED, STATUS_PARTIALLY_REFUNDED},
        STATUS_CANCELLED: set(),
        STATUS_PAYMENT_FAILED: {STATUS_PAYMENT_PENDING, STATUS_CANCELLED},
        STATUS_REFUNDED: set(),
        STATUS_PARTIALLY_REFUNDED: set(),
    }

    def transition_to(self, new_status, user=None, notes='', force=False):
        """
        Safely transition order status enforcing state machine rules.
        """
        if self.status == new_status:
            return self

        allowed = self.ALLOWED_TRANSITIONS.get(self.status, set())
        is_admin = user and getattr(user, 'profile', None) and user.profile.role == 'ADMIN'

        if new_status not in allowed and not (force or is_admin):
            from rest_framework.exceptions import ValidationError
            raise ValidationError(
                f"Invalid status transition from '{self.status}' to '{new_status}'."
            )

        old_status = self.status
        self.status = new_status
        self.save()

        try:
            from api.models import AuditLog
            AuditLog.objects.create(
                actor=user if user and user.is_authenticated else None,
                action=AuditLog.ACTION_CANCELLATION if new_status == self.STATUS_CANCELLED else AuditLog.ACTION_UPDATE,
                resource_type='Order',
                resource_id=str(self.id),
                before={'status': old_status},
                after={'status': new_status},
                notes=notes or f"Transitioned order from '{old_status}' to '{new_status}'",
            )
        except Exception:
            pass

        try:
            from api.services import send_order_sms_notification, auto_assign_nearest_rider
            if new_status in {self.STATUS_CONFIRMED, self.STATUS_OUT_FOR_DELIVERY, self.STATUS_DELIVERED}:
                event_type = 'CONFIRMED' if new_status == self.STATUS_CONFIRMED else ('OUT_FOR_DELIVERY' if new_status == self.STATUS_OUT_FOR_DELIVERY else 'DELIVERED')
                send_order_sms_notification(self, event_type)

            # Automated Dispatch Engine
            if new_status == self.STATUS_READY_FOR_PICKUP and not self.assigned_rider:
                auto_assign_nearest_rider(self)

            # Loyalty Points Accrual
            if new_status in {self.STATUS_DELIVERED, self.STATUS_COMPLETED} and self.phone:
                pts = max(1, int(float(self.total or 0) / 100))
                from api.models import LoyaltyAccount
                loyalty, _ = LoyaltyAccount.objects.get_or_create(customer_phone=self.phone, defaults={'customer_name': self.customer})
                loyalty.points_balance += pts
                loyalty.total_points_earned += pts
                if loyalty.total_points_earned >= 1000:
                    loyalty.tier = 'Platinum'
                elif loyalty.total_points_earned >= 300:
                    loyalty.tier = 'Gold'
                loyalty.save()
        except Exception:
            pass

        return self

    class Meta:
        ordering = ['-date']

    def save(self, *args, **kwargs):
        if not self.id:
            from django.utils import timezone
            import random
            today_str = timezone.now().strftime('%Y%m%d')
            rand_seq = random.randint(10000, 99999)
            self.id = f"MF-{today_str}-{rand_seq}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Order {self.id} - {self.customer}"

class PaymentTransaction(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('initiated', 'Initiated'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    ]

    id = models.CharField(max_length=100, primary_key=True)
    order = models.ForeignKey('Order', on_delete=models.CASCADE, related_name='transactions')
    mpesa_request_id = models.CharField(max_length=100, blank=True, null=True)
    checkout_request_id = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        unique=True,   # ensures idempotency — duplicate callbacks can't match >1 row
    )
    merchant_request_id = models.CharField(max_length=100, blank=True, null=True)
    callback_token = models.CharField(max_length=100, blank=True, null=True)
    phone_number = models.CharField(max_length=20)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    mpesa_receipt_number = models.CharField(max_length=50, blank=True, null=True)
    transaction_date = models.CharField(max_length=50, blank=True, null=True)
    result_code = models.IntegerField(blank=True, null=True)
    result_description = models.TextField(blank=True, null=True)
    callback_metadata = models.JSONField(blank=True, null=True)
    raw_response = models.JSONField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Payment {self.id} - Order {self.order.id}"


# ---------------------------------------------------------------------------
# User Profile (role extension for Django's built-in User)
# ---------------------------------------------------------------------------

class DeliveryZone(models.Model):
    """
    Named delivery area with a flat delivery fee.
    Future: add polygon / radius geometry for automatic zone detection.
    """
    name = models.CharField(max_length=100, unique=True)  # e.g. 'CBD', 'Westlands'
    description = models.TextField(blank=True)
    fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} (KES {self.fee})"

class Kitchen(models.Model):
    """
    A physical kitchen / preparation centre.
    Supports multiple kitchens without restructuring (Task constraint).
    Orders have a nullable FK here; default is seeded as 'Nairobi Central'.
    """
    name = models.CharField(max_length=200, unique=True)
    address = models.TextField()
    phone = models.CharField(max_length=20, blank=True)
    zone = models.ForeignKey(
        'DeliveryZone',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='kitchens',
    )
    is_active = models.BooleanField(default=True)
    # Geo coordinates for future dispatch optimisation
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name

class Delivery(models.Model):
    """
    One-to-one with an Order once a rider is assigned.
    Tracks the full delivery lifecycle separately from Order so the
    order status remains the customer-visible state.
    """
    STATUS_PENDING = 'pending'
    STATUS_ASSIGNED = 'assigned'
    STATUS_EN_ROUTE_TO_KITCHEN = 'en_route_kitchen'
    STATUS_AT_KITCHEN = 'at_kitchen'
    STATUS_PICKED_UP = 'picked_up'
    STATUS_EN_ROUTE_TO_CUSTOMER = 'en_route_customer'
    STATUS_DELIVERED = 'delivered'
    STATUS_FAILED = 'failed'

    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending Assignment'),
        (STATUS_ASSIGNED, 'Rider Assigned'),
        (STATUS_EN_ROUTE_TO_KITCHEN, 'En Route to Kitchen'),
        (STATUS_AT_KITCHEN, 'At Kitchen'),
        (STATUS_PICKED_UP, 'Picked Up'),
        (STATUS_EN_ROUTE_TO_CUSTOMER, 'En Route to Customer'),
        (STATUS_DELIVERED, 'Delivered'),
        (STATUS_FAILED, 'Failed'),
    ]

    order = models.OneToOneField(
        'Order',
        on_delete=models.CASCADE,
        related_name='delivery',
    )
    rider = models.ForeignKey(
        'Rider',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='deliveries',
    )
    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING,
    )
    assigned_at = models.DateTimeField(null=True, blank=True)
    pickup_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    # Estimated times
    estimated_pickup_at = models.DateTimeField(null=True, blank=True)
    estimated_delivery_at = models.DateTimeField(null=True, blank=True)
    # Customer confirmation
    confirmation_code = models.CharField(max_length=6, blank=True)  # OTP for delivery confirmation
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Deliveries'

    def __str__(self):
        return f"Delivery for Order {self.order_id} [{self.status}]"

class InventoryItem(models.Model):
    """
    Tracks stock of raw materials / pre-prepared items at a kitchen.
    Linked to the Product catalogue by name; a formal FK can be added
    once the product catalogue stabilises.
    """
    kitchen = models.ForeignKey(
        'Kitchen',
        on_delete=models.CASCADE,
        related_name='inventory',
    )
    product = models.ForeignKey(
        'Product',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='inventory_items',
    )
    name = models.CharField(max_length=200)  # fallback if product is null
    unit = models.CharField(max_length=50, default='kg')  # e.g. kg, litres, pieces
    quantity = models.DecimalField(max_digits=10, decimal_places=3, default=0)
    reorder_threshold = models.DecimalField(max_digits=10, decimal_places=3, default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['kitchen', 'name']
        unique_together = [('kitchen', 'name')]

    def __str__(self):
        return f"{self.name} @ {self.kitchen.name}: {self.quantity} {self.unit}"

    @property
    def is_low_stock(self):
        return self.quantity <= self.reorder_threshold

class InventoryTransaction(models.Model):
    """
    Immutable ledger entry for every inventory movement.
    Quantity is signed: positive = stock in, negative = stock out / consumed.
    """
    TYPE_RESTOCK = 'restock'
    TYPE_CONSUMPTION = 'consumption'
    TYPE_WASTE = 'waste'
    TYPE_ADJUSTMENT = 'adjustment'
    TYPE_TRANSFER = 'transfer'

    TYPE_CHOICES = [
        (TYPE_RESTOCK, 'Restock'),
        (TYPE_CONSUMPTION, 'Consumption'),
        (TYPE_WASTE, 'Waste'),
        (TYPE_ADJUSTMENT, 'Adjustment'),
        (TYPE_TRANSFER, 'Transfer'),
    ]

    item = models.ForeignKey(
        'InventoryItem',
        on_delete=models.CASCADE,
        related_name='transactions',
    )
    transaction_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    quantity_change = models.DecimalField(max_digits=10, decimal_places=3)  # signed
    quantity_before = models.DecimalField(max_digits=10, decimal_places=3)
    quantity_after = models.DecimalField(max_digits=10, decimal_places=3)
    order = models.ForeignKey(
        'Order',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='inventory_transactions',
    )  # set when consumption is linked to an order
    performed_by = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='inventory_transactions',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        sign = '+' if self.quantity_change >= 0 else ''
        return f"{self.item.name}: {sign}{self.quantity_change} ({self.transaction_type})"

class AuditLog(models.Model):
    """
    Append-only audit trail for security-sensitive mutations.
    Required events: price changes, refunds, order cancellations, role changes.
    """
    ACTION_CREATE = 'CREATE'
    ACTION_UPDATE = 'UPDATE'
    ACTION_DELETE = 'DELETE'
    ACTION_PRICE_CHANGE = 'PRICE_CHANGE'
    ACTION_REFUND = 'REFUND'
    ACTION_CANCELLATION = 'CANCELLATION'
    ACTION_ROLE_CHANGE = 'ROLE_CHANGE'
    ACTION_LOGIN = 'LOGIN'
    ACTION_LOGOUT = 'LOGOUT'

    ACTION_CHOICES = [
        (ACTION_CREATE, 'Create'),
        (ACTION_UPDATE, 'Update'),
        (ACTION_DELETE, 'Delete'),
        (ACTION_PRICE_CHANGE, 'Price Change'),
        (ACTION_REFUND, 'Refund'),
        (ACTION_CANCELLATION, 'Cancellation'),
        (ACTION_ROLE_CHANGE, 'Role Change'),
        (ACTION_LOGIN, 'Login'),
        (ACTION_LOGOUT, 'Logout'),
    ]

    actor = models.ForeignKey(
        'auth.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_logs',
    )  # null if system-generated (e.g. Daraja callback)
    action = models.CharField(max_length=30, choices=ACTION_CHOICES)
    resource_type = models.CharField(max_length=100)  # e.g. 'Order', 'Product'
    resource_id = models.CharField(max_length=100)    # the PK of the changed object
    before = models.JSONField(null=True, blank=True)  # state before change
    after = models.JSONField(null=True, blank=True)   # state after change
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=500, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        # Never allow UPDATE or DELETE on audit logs
        # (enforce via admin and custom model mixin in Step 7)

    def __str__(self):
        actor_str = self.actor.email if self.actor else 'system'
        return f"{actor_str} {self.action} {self.resource_type}#{self.resource_id}"

    def save(self, *args, **kwargs):
        """Prevent updates — audit logs are immutable."""
        if self.pk:
            raise ValueError("AuditLog records are immutable and cannot be updated.")
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        """Prevent deletion — audit logs are immutable."""
        raise ValueError("AuditLog records are immutable and cannot be deleted.")


class Promotion(models.Model):
    """Discount codes and promotional offers."""
    code = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    discount_percent = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    min_order_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    valid_from = models.DateTimeField(auto_now_add=True)
    valid_until = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Promo {self.code} ({self.discount_percent or self.discount_amount})"


class RiderPayout(models.Model):
    """Ledger tracking rider earnings and weekly payouts."""
    rider_name = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    period_start = models.DateField(auto_now_add=True)
    period_end = models.DateField(auto_now_add=True)
    is_paid = models.BooleanField(default=False)
    paid_at = models.DateTimeField(null=True, blank=True)
    mpesa_reference = models.CharField(max_length=100, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Payout for {self.rider_name}: KES {self.amount}"


class LoyaltyAccount(models.Model):
    """Customer loyalty points account."""
    customer_phone = models.CharField(max_length=20, unique=True)
    customer_name = models.CharField(max_length=200, blank=True)
    points_balance = models.IntegerField(default=0)
    total_points_earned = models.IntegerField(default=0)
    tier = models.CharField(max_length=20, default='Silver')  # Silver, Gold, Platinum
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-points_balance']

    def __str__(self):
        return f"Loyalty {self.customer_phone}: {self.points_balance} pts ({self.tier})"


class SupportTicket(models.Model):
    """Customer support tickets linked to orders."""
    CATEGORY_CHOICES = [
        ('missing_item', 'Missing Item'),
        ('late_delivery', 'Late Delivery'),
        ('payment_issue', 'Payment Issue'),
        ('quality', 'Food Quality'),
        ('general', 'General Query'),
    ]
    STATUS_CHOICES = [
        ('open', 'Open'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    ]

    id = models.CharField(max_length=50, primary_key=True)
    customer_name = models.CharField(max_length=200)
    customer_phone = models.CharField(max_length=20)
    order_id = models.CharField(max_length=50, blank=True, null=True)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default='general')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    subject = models.CharField(max_length=200)
    description = models.TextField()
    resolution_notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.id:
            import time
            self.id = f"TKT-{int(time.time() * 1000) % 1000000:06d}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Ticket {self.id} [{self.status}]: {self.subject}"



