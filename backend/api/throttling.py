"""
Custom Rate Limiting Throttles for M-Fish API
"""

from rest_framework.throttling import AnonRateThrottle, UserRateThrottle


class AuthRateThrottle(AnonRateThrottle):
    """Throttle for sensitive auth endpoints (5 req/min)."""
    scope = 'auth'


class PaymentRateThrottle(AnonRateThrottle):
    """Throttle for payment initiation endpoints (10 req/min)."""
    scope = 'payment'
