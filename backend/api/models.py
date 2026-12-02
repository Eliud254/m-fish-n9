import uuid
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.utils import timezone

# ─── User & Authentication ───────────────────────────────────────────────────

class UserRole(models.TextChoices):
    CUSTOMER = 'CUSTOMER', 'Customer'
    KITCHEN_STAFF = 'KITCHEN_STAFF', 'Kitchen Staff'
    RIDER = 'RIDER', 'Rider'
    ADMIN = 'ADMIN', 'Admin'
    SUPER_ADMIN = 'SUPER_ADMIN', 'Super Admin'


class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email address is required')
        email = self.normalize_email(email)
        extra_fields.setdefault('is_active', True)
        user = self.model(email=email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', UserRole.ADMIN)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    name = models.CharField(max_length=255)
    phone = models.CharField(max_length=50, blank=True, null=True)
    role = models.CharField(max_length=50, choices=UserRole.choices, default=UserRole.CUSTOMER)
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    def __str__(self):
        return f"{self.name} ({self.email}) - {self.role}"


# ─── Customer ───────────────────────────────────────────────────────────────

class Customer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='customer_profile')
    street = models.CharField(max_length=255, blank=True, default='')
    city = models.CharField(max_length=100, blank=True, default='Nairobi')
    county = models.CharField(max_length=100, blank=True, default='Nairobi')
    country = models.CharField(max_length=100, blank=True, default='Kenya')
    lat = models.FloatField(null=True, blank=True)
    lon = models.FloatField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def defaultAddress(self):
        return {
            'street': self.street,
            'city': self.city,
            'county': self.county,
            'country': self.country,
            'lat': self.lat,
            'lon': self.lon,
        }

    def __str__(self):
        return f"Customer: {self.user.name}"


# ─── Kitchen ────────────────────────────────────────────────────────────────

class Kitchen(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    street = models.CharField(max_length=255, blank=True, default='Kenyatta Ave')
    city = models.CharField(max_length=100, blank=True, default='Nairobi')
    county = models.CharField(max_length=100, blank=True, default='Nairobi')
    country = models.CharField(max_length=100, blank=True, default='Kenya')
    lat = models.FloatField(null=True, blank=True, default=-1.286389)
    lon = models.FloatField(null=True, blank=True, default=36.817223)
    status = models.CharField(max_length=20, choices=[('OPEN', 'OPEN'), ('CLOSED', 'CLOSED'), ('BUSY', 'BUSY')], default='OPEN')
    open_time = models.CharField(max_length=20, default='08:00')
    close_time = models.CharField(max_length=20, default='22:00')
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def address(self):
        return {
            'street': self.street,
            'city': self.city,
            'county': self.county,
            'country': self.country,
            'lat': self.lat,
            'lon': self.lon,
        }

    @property
    def operatingHours(self):
        return {
            'open': self.open_time,
            'close': self.close_time,
        }

    def __str__(self):
        return self.name


# ─── Rider ──────────────────────────────────────────────────────────────────

class Rider(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='rider_profile')
    is_online = models.BooleanField(default=False)
    lat = models.FloatField(null=True, blank=True)
    lon = models.FloatField(null=True, blank=True)
    status = models.CharField(
        max_length=30,
        choices=[('AVAILABLE', 'AVAILABLE'), ('ON_DELIVERY', 'ON_DELIVERY'), ('OFFLINE', 'OFFLINE'), ('SUSPENDED', 'SUSPENDED')],
        default='OFFLINE'
    )
    vehicle_type = models.CharField(max_length=50, default='Motorcycle')
    plate_number = models.CharField(max_length=50, blank=True, default='KMDF 123X')
    date_of_birth = models.DateField(null=True, blank=True)
    national_id = models.CharField(max_length=100, blank=True, default='')
    street_address = models.CharField(max_length=255, blank=True, default='')
    city = models.CharField(max_length=100, blank=True, default='')
    postal_code = models.CharField(max_length=30, blank=True, default='')
    delivery_zone = models.CharField(max_length=120, blank=True, default='')
    availability = models.CharField(max_length=100, blank=True, default='Flexible')
    vehicle_make_model = models.CharField(max_length=120, blank=True, default='')
    vehicle_year = models.CharField(max_length=10, blank=True, default='')
    vehicle_color = models.CharField(max_length=50, blank=True, default='')
    license_number = models.CharField(max_length=100, blank=True, default='')
    license_expiry = models.DateField(null=True, blank=True)
    insurance_provider = models.CharField(max_length=120, blank=True, default='')
    emergency_contact_name = models.CharField(max_length=150, blank=True, default='')
    emergency_contact_phone = models.CharField(max_length=30, blank=True, default='')
    payout_method = models.CharField(max_length=50, blank=True, default='Mobile Money')
    payout_account = models.CharField(max_length=150, blank=True, default='')
    has_thermal_bag = models.BooleanField(default=False)
    background_check_consent = models.BooleanField(default=False)
    terms_accepted = models.BooleanField(default=False)
    total_deliveries = models.IntegerField(default=0)
    earnings = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    rating = models.FloatField(default=5.0)
    approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def currentLocation(self):
        if self.lat is not None and self.lon is not None:
            return {'lat': self.lat, 'lon': self.lon}
        return None

    def __str__(self):
        return f"Rider: {self.user.name} ({self.status})"


# ─── Product ────────────────────────────────────────────────────────────────

class Product(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.ImageField(upload_to='products/', null=True, blank=True)
    image_url = models.CharField(max_length=500, blank=True, default='/fried-tilapia.jpg')
    category = models.CharField(max_length=100, default='Fresh Fish')
    is_available = models.BooleanField(default=True)
    stock = models.IntegerField(default=50)
    popular = models.BooleanField(default=False)
    featured = models.BooleanField(default=False)
    order_index = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


# ─── Order & OrderItem ──────────────────────────────────────────────────────

class OrderStatus(models.TextChoices):
    PENDING = 'PENDING', 'PENDING'
    PAYMENT_PENDING = 'PAYMENT_PENDING', 'PAYMENT_PENDING'
    CONFIRMED = 'CONFIRMED', 'CONFIRMED'
    ACCEPTED = 'ACCEPTED', 'ACCEPTED'
    PREPARING = 'PREPARING', 'PREPARING'
    READY_FOR_PICKUP = 'READY_FOR_PICKUP', 'READY_FOR_PICKUP'
    RIDER_ASSIGNED = 'RIDER_ASSIGNED', 'RIDER_ASSIGNED'
    PICKED_UP = 'PICKED_UP', 'PICKED_UP'
    OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY', 'OUT_FOR_DELIVERY'
    DELIVERED = 'DELIVERED', 'DELIVERED'
    CANCELLED = 'CANCELLED', 'CANCELLED'


class Order(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True, blank=True, related_name='orders')
    kitchen = models.ForeignKey(Kitchen, on_delete=models.SET_NULL, null=True, blank=True, related_name='orders')
    rider = models.ForeignKey(Rider, on_delete=models.SET_NULL, null=True, blank=True, related_name='orders')
    status = models.CharField(max_length=50, choices=OrderStatus.choices, default=OrderStatus.PENDING)
    delivery_address = models.JSONField(default=dict, blank=True)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    delivery_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    notes = models.TextField(blank=True, default='')
    cancellation_reason = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Order #{str(self.id)[:8]} - {self.status}"


class OrderItem(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True, related_name='order_items')
    quantity = models.IntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    prep_style = models.CharField(max_length=100, blank=True, default='')

    def __str__(self):
        return f"{self.quantity}x {self.product.name if self.product else 'Item'} for Order {str(self.order.id)[:8]}"


# ─── Payment ────────────────────────────────────────────────────────────────

class Payment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    method = models.CharField(max_length=20, choices=[('MPESA', 'MPESA'), ('CARD', 'CARD'), ('CASH', 'CASH')], default='MPESA')
    status = models.CharField(max_length=20, choices=[('PENDING', 'PENDING'), ('COMPLETED', 'COMPLETED'), ('FAILED', 'FAILED'), ('REFUNDED', 'REFUNDED')], default='PENDING')
    mpesa_code = models.CharField(max_length=100, blank=True, default='')
    phone_number = models.CharField(max_length=50, blank=True, default='')
    checkout_request_id = models.CharField(max_length=100, blank=True, default='')
    merchant_request_id = models.CharField(max_length=100, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Payment {self.amount} for Order {str(self.order.id)[:8]} ({self.status})"


# ─── Delivery ───────────────────────────────────────────────────────────────

class Delivery(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='delivery_record')
    rider = models.ForeignKey(Rider, on_delete=models.SET_NULL, null=True, blank=True, related_name='deliveries')
    pickup_location = models.JSONField(default=dict, blank=True)
    delivery_location = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=50, choices=OrderStatus.choices, default=OrderStatus.PENDING)
    picked_up_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Delivery for Order #{str(self.order.id)[:8]}"


# ─── Inventory ──────────────────────────────────────────────────────────────

class Inventory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True, related_name='inventory_records')
    item_name = models.CharField(max_length=255)
    category = models.CharField(max_length=100, default='Fresh Fish')
    quantity = models.IntegerField(default=100)
    unit = models.CharField(max_length=20, default='kg')
    min_threshold = models.IntegerField(default=20)
    status = models.CharField(max_length=30, default='IN_STOCK')
    unit_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if self.quantity <= 0:
            self.status = 'OUT_OF_STOCK'
        elif self.quantity <= self.min_threshold:
            self.status = 'LOW_STOCK'
        else:
            self.status = 'IN_STOCK'
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.item_name} ({self.quantity} {self.unit})"


class InventoryHistory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    inventory = models.ForeignKey(Inventory, on_delete=models.CASCADE, related_name='history')
    change_type = models.CharField(max_length=20)  # ADD, REMOVE, ADJUST, WASTE
    quantity = models.IntegerField()
    reason = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.change_type} {self.quantity} for {self.inventory.item_name}"


# ─── Rider Payouts (Finance) ────────────────────────────────────────────────

class RiderPayout(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    rider = models.ForeignKey(Rider, on_delete=models.CASCADE, related_name='payouts')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=[('PAID', 'PAID'), ('PENDING', 'PENDING'), ('PROCESSING', 'PROCESSING')], default='PENDING')
    payment_method = models.CharField(max_length=50, default='MPESA')
    orders_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Payout KES {self.amount} to {self.rider.user.name} ({self.status})"


# ─── Loyalty ────────────────────────────────────────────────────────────────

class Loyalty(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    customer = models.OneToOneField(Customer, on_delete=models.CASCADE, related_name='loyalty_account')
    points = models.IntegerField(default=0)
    tier = models.CharField(max_length=20, default='BRONZE')  # BRONZE, SILVER, GOLD, PLATINUM
    history = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Loyalty: {self.customer.user.name} - {self.points} pts ({self.tier})"


# ─── Promotions ─────────────────────────────────────────────────────────────

class Promotion(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=50, unique=True)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    discount_type = models.CharField(max_length=20, choices=[('PERCENTAGE', 'PERCENTAGE'), ('FIXED', 'FIXED')], default='PERCENTAGE')
    discount_value = models.DecimalField(max_digits=10, decimal_places=2, default=10.00)
    min_order = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    max_discount = models.DecimalField(max_digits=10, decimal_places=2, default=500.00)
    is_active = models.BooleanField(default=True)
    usage_count = models.IntegerField(default=0)
    start_date = models.DateTimeField(null=True, blank=True)
    end_date = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.code} - {self.title}"


# ─── Support Tickets ────────────────────────────────────────────────────────

class SupportTicket(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True, blank=True, related_name='support_tickets')
    customer_name = models.CharField(max_length=255, blank=True, default='')
    customer_email = models.CharField(max_length=255, blank=True, default='')
    subject = models.CharField(max_length=255)
    message = models.TextField()
    priority = models.CharField(max_length=20, choices=[('LOW', 'LOW'), ('MEDIUM', 'MEDIUM'), ('HIGH', 'HIGH'), ('URGENT', 'URGENT')], default='MEDIUM')
    status = models.CharField(max_length=20, choices=[('OPEN', 'OPEN'), ('IN_PROGRESS', 'IN_PROGRESS'), ('RESOLVED', 'RESOLVED'), ('CLOSED', 'CLOSED')], default='OPEN')
    responses = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Ticket #{str(self.id)[:8]}: {self.subject}"


# ─── Audit Log ──────────────────────────────────────────────────────────────

class AuditLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='audit_logs')
    user_name = models.CharField(max_length=255, blank=True, default='')
    action = models.CharField(max_length=255)
    details = models.TextField(blank=True, default='')
    ip_address = models.CharField(max_length=50, blank=True, default='')
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.timestamp.strftime('%Y-%m-%d %H:%M')}] {self.user_name}: {self.action}"
