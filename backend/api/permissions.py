from rest_framework.permissions import BasePermission, SAFE_METHODS
from .models import UserRole


def _role(user):
    return str(getattr(user, 'role', '') or '').upper()


class IsAdminRole(BasePermission):
    """Allow access only to authenticated Admin / Super Admin / Django superusers."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if getattr(user, 'is_superuser', False):
            return True
        return _role(user) in (UserRole.ADMIN, UserRole.SUPER_ADMIN)


class IsAdminOrKitchen(BasePermission):
    """Allow access to Admin or Kitchen Staff."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if getattr(user, 'is_superuser', False):
            return True
        return _role(user) in (UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.KITCHEN_STAFF)


class IsAdminOrRider(BasePermission):
    """Allow access to Admin or Rider accounts."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if getattr(user, 'is_superuser', False):
            return True
        return _role(user) in (UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.RIDER)


class IsStaffRole(BasePermission):
    """Allow access to any internal staff role (Admin, Kitchen Staff, Rider)."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if getattr(user, 'is_superuser', False):
            return True
        return _role(user) in (
            UserRole.ADMIN,
            UserRole.SUPER_ADMIN,
            UserRole.KITCHEN_STAFF,
            UserRole.RIDER,
        )


class IsAdminOrKitchenOrReadOnly(BasePermission):
    """Public read access; write access restricted to Admin or Kitchen Staff."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if getattr(user, 'is_superuser', False):
            return True
        return _role(user) in (UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.KITCHEN_STAFF)
