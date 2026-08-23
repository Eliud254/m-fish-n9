from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver




class Customer(models.Model):
    id = models.CharField(max_length=100, primary_key=True)
    name = models.CharField(max_length=200)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=20)
    address = models.TextField(blank=True, null=True)
    total_orders = models.IntegerField(default=0)
    total_spent = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-total_spent']

    def __str__(self):
        return self.name

class UserProfile(models.Model):
    ROLE_ADMIN = 'ADMIN'
    ROLE_CUSTOMER = 'CUSTOMER'
    ROLE_RIDER = 'RIDER'
    ROLE_KITCHEN_STAFF = 'KITCHEN_STAFF'

    ROLE_CHOICES = [
        (ROLE_ADMIN, 'Admin'),
        (ROLE_CUSTOMER, 'Customer'),
        (ROLE_RIDER, 'Rider'),
        (ROLE_KITCHEN_STAFF, 'Kitchen Staff'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile',
    )
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default=ROLE_CUSTOMER,
    )
    phone = models.CharField(max_length=20, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.email} ({self.role})"


@receiver(post_save, sender=User)
def create_or_save_user_profile(sender, instance, created, **kwargs):
    """Auto-create a CUSTOMER profile for every new Django User.
    Superusers get ADMIN role automatically."""
    if created:
        role = UserProfile.ROLE_ADMIN if instance.is_superuser else UserProfile.ROLE_CUSTOMER
        UserProfile.objects.get_or_create(user=instance, defaults={'role': role})
    elif hasattr(instance, 'profile') and instance.is_superuser:
        # Promote to ADMIN when is_superuser is set
        profile = instance.profile
        if profile.role != UserProfile.ROLE_ADMIN:
            profile.role = UserProfile.ROLE_ADMIN
            profile.save(update_fields=['role'])


# ===========================================================================
# Step 3 — New domain models: Kitchen, Rider, Delivery, Inventory, AuditLog
# ===========================================================================

class KitchenStaff(models.Model):
    """
    Links a UserProfile (role=KITCHEN_STAFF) to a specific Kitchen.
    A staff member can only belong to one kitchen at a time.
    """
    profile = models.OneToOneField(
        UserProfile,
        on_delete=models.CASCADE,
        related_name='kitchen_staff_profile',
        limit_choices_to={'role': UserProfile.ROLE_KITCHEN_STAFF},
    )
    kitchen = models.ForeignKey(
        'Kitchen',
        on_delete=models.CASCADE,
        related_name='staff',
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.profile.user.get_full_name()} @ {self.kitchen.name}"

class Rider(models.Model):
    """
    A delivery rider linked to a UserProfile (role=RIDER).
    """
    VEHICLE_BICYCLE = 'bicycle'
    VEHICLE_MOTORBIKE = 'motorbike'
    VEHICLE_CAR = 'car'

    VEHICLE_CHOICES = [
        (VEHICLE_BICYCLE, 'Bicycle'),
        (VEHICLE_MOTORBIKE, 'Motorbike'),
        (VEHICLE_CAR, 'Car'),
    ]

    profile = models.OneToOneField(
        UserProfile,
        on_delete=models.CASCADE,
        related_name='rider_profile',
        limit_choices_to={'role': UserProfile.ROLE_RIDER},
    )
    vehicle_type = models.CharField(
        max_length=20,
        choices=VEHICLE_CHOICES,
        default=VEHICLE_MOTORBIKE,
    )
    vehicle_plate = models.CharField(max_length=20, blank=True)
    is_online = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.profile.user.get_full_name()} ({self.vehicle_type})"

class RiderLocation(models.Model):
    """
    GPS breadcrumb for a rider. Written frequently (every 30s while on delivery).
    Only the latest record per rider matters for dispatch; history is kept for SLA audits.
    """
    rider = models.ForeignKey(
        Rider,
        on_delete=models.CASCADE,
        related_name='locations',
    )
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    accuracy = models.FloatField(null=True, blank=True)  # metres
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-recorded_at']
        indexes = [
            models.Index(fields=['rider', '-recorded_at']),
        ]

    def __str__(self):
        return f"{self.rider} @ ({self.latitude}, {self.longitude})"

