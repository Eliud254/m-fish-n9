from rest_framework.permissions import BasePermission, SAFE_METHODS
from .models import UserProfile


class IsAdmin(BasePermission):
    """Allows access only to authenticated users with role=ADMIN."""
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        profile = getattr(request.user, 'profile', None)
        return bool(profile and profile.role == UserProfile.ROLE_ADMIN)


class IsAdminOrReadOnly(BasePermission):
    """Allows read-only access to anyone, write access to ADMIN users."""
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        if not (request.user and request.user.is_authenticated):
            return False
        profile = getattr(request.user, 'profile', None)
        return bool(profile and profile.role == UserProfile.ROLE_ADMIN)


class IsKitchenStaff(BasePermission):
    """Allows access to KITCHEN_STAFF or ADMIN users."""
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        profile = getattr(request.user, 'profile', None)
        return bool(profile and profile.role in (UserProfile.ROLE_KITCHEN_STAFF, UserProfile.ROLE_ADMIN))


class IsRider(BasePermission):
    """Allows access to RIDER or ADMIN users."""
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        profile = getattr(request.user, 'profile', None)
        return bool(profile and profile.role in (UserProfile.ROLE_RIDER, UserProfile.ROLE_ADMIN))
