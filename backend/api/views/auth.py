"""
Auth views for M-Fish API using DRF exceptions for standardized error formatting.

Endpoints
---------
POST /api/auth/token/
    Accepts { email, password }.
    Returns { access, refresh, user: { id, email, name, role } }.
    Requires user to have role=ADMIN.

POST /api/auth/staff-token/
    Accepts { email, password }.
    Returns { access, refresh, user: { id, email, name, role } }.
    Requires user to have role=KITCHEN_STAFF, RIDER, or ADMIN.

GET  /api/auth/me/
    Returns the current authenticated user's profile.

POST /api/auth/logout/
    Client-side logout.
"""

from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import AuthenticationFailed, PermissionDenied, ValidationError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from api.models import UserProfile
from api.throttling import AuthRateThrottle


def _user_payload(user):
    """Build the user data dict returned in login responses."""
    profile = getattr(user, 'profile', None)
    role = profile.role if profile else UserProfile.ROLE_CUSTOMER
    full_name = f"{user.first_name} {user.last_name}".strip() or user.username
    return {
        'id': user.pk,
        'email': user.email,
        'name': full_name,
        'role': role,
        'username': user.username,
    }


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AuthRateThrottle])
def admin_token_obtain(request):
    """
    POST /api/auth/token/
    Obtain a JWT pair for an ADMIN user.
    """
    email = request.data.get('email', '').strip().lower()
    password = request.data.get('password', '')

    if not email or not password:
        raise ValidationError({'email': 'email and password are required'})

    user = User.objects.filter(email__iexact=email).order_by('-is_superuser', '-is_staff', '-date_joined').first()
    if not user:
        user = User.objects.filter(username__iexact=email).order_by('-is_superuser', '-is_staff', '-date_joined').first()

    if not user or not user.check_password(password):
        raise AuthenticationFailed('Invalid credentials')

    if not user.is_active:
        raise PermissionDenied('Account is disabled')

    profile = getattr(user, 'profile', None)
    role = profile.role if profile else UserProfile.ROLE_CUSTOMER

    if role != UserProfile.ROLE_ADMIN:
        raise PermissionDenied('Admin access required')

    refresh = RefreshToken.for_user(user)
    refresh['role'] = role

    return Response({
        'success': True,
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': _user_payload(user),
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AuthRateThrottle])
def staff_token_obtain(request):
    """
    POST /api/auth/staff-token/
    Obtain a JWT pair for KITCHEN_STAFF or RIDER users.
    """
    email = request.data.get('email', '').strip().lower()
    password = request.data.get('password', '')

    if not email or not password:
        raise ValidationError({'email': 'email and password are required'})

    user = User.objects.filter(email__iexact=email).order_by('-is_superuser', '-is_staff', '-date_joined').first()
    if not user:
        user = User.objects.filter(username__iexact=email).order_by('-is_superuser', '-is_staff', '-date_joined').first()

    if not user or not user.check_password(password):
        raise AuthenticationFailed('Invalid credentials')

    if not user.is_active:
        raise PermissionDenied('Account is disabled')

    profile = getattr(user, 'profile', None)
    role = profile.role if profile else UserProfile.ROLE_CUSTOMER

    allowed_roles = (UserProfile.ROLE_KITCHEN_STAFF, UserProfile.ROLE_RIDER, UserProfile.ROLE_ADMIN)
    if role not in allowed_roles:
        raise PermissionDenied('Staff access required')

    refresh = RefreshToken.for_user(user)
    refresh['role'] = role

    return Response({
        'success': True,
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': _user_payload(user),
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    """GET /api/auth/me/ — return current user's profile."""
    return Response({
        'success': True,
        'user': _user_payload(request.user),
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    """
    POST /api/auth/logout/
    Blacklists the supplied refresh token on the server so it cannot be
    exchanged for a new access token, even before its natural expiry.
    """
    refresh_token = request.data.get('refresh')
    if refresh_token:
        try:
            from rest_framework_simplejwt.tokens import RefreshToken as _RefreshToken
            from rest_framework_simplejwt.exceptions import TokenError
            token = _RefreshToken(refresh_token)
            token.blacklist()
        except TokenError:
            # Token already invalid / already blacklisted — treat as success
            pass
    return Response(
        {'success': True, 'message': 'Logged out successfully.'},
        status=status.HTTP_200_OK,
    )


token_refresh = TokenRefreshView.as_view()
