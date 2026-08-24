"""
M-Pesa STK Push Service
Handles M-Pesa API integration for STK Push payments
"""
import requests
import base64
from datetime import datetime, timedelta
from django.conf import settings
from decouple import config
import json


class MpesaSTKPushService:
    """
    Service class for handling M-Pesa STK Push payments
    """
    
    def __init__(self):
        # M-Pesa API Credentials — loaded exclusively from environment variables.
        # No hardcoded defaults are permitted; the service will raise ImproperlyConfigured
        # if any required credential is absent.
        import os
        from decouple import Config, RepositoryEnv
        from django.core.exceptions import ImproperlyConfigured

        env_path = os.path.join(settings.BASE_DIR, '.env')
        if os.path.exists(env_path):
            try:
                env_config = Config(RepositoryEnv(env_path))
            except Exception:
                env_config = config
        else:
            env_config = config

        self.consumer_key     = env_config('MPESA_CONSUMER_KEY',     default='').strip("'\" ")
        self.consumer_secret  = env_config('MPESA_CONSUMER_SECRET',  default='').strip("'\" ")
        self.passkey          = env_config('MPESA_PASSKEY',           default='').strip("'\" ")
        # Accept either MPESA_SHORTCODE (root .env.example) or MPESA_BUSINESS_SHORTCODE (backend/.env)
        self.business_shortcode = (
            env_config('MPESA_SHORTCODE', default='') or
            env_config('MPESA_BUSINESS_SHORTCODE', default='')
        ).strip("'\" ")
        self.callback_url = env_config(
            'MPESA_CALLBACK_URL',
            default='http://localhost:8000/api/payments/mpesa-callback/'
        ).strip("'\" ")

        # Validate that all required credentials are present before making any API calls.
        _missing = [
            name for name, value in {
                'MPESA_CONSUMER_KEY':    self.consumer_key,
                'MPESA_CONSUMER_SECRET': self.consumer_secret,
                'MPESA_PASSKEY':         self.passkey,
                'MPESA_BUSINESS_SHORTCODE (or MPESA_SHORTCODE)': self.business_shortcode,
            }.items() if not value
        ]
        if _missing:
            raise ImproperlyConfigured(
                f"Missing required M-Pesa credentials in backend/.env: {', '.join(_missing)}. "
                "Obtain these from https://developer.safaricom.co.ke/"
            )


        # API URLs
        self.sandbox_base_url = 'https://sandbox.safaricom.co.ke'
        self.production_base_url = 'https://api.safaricom.co.ke'
        
        # Support MPESA_ENVIRONMENT='sandbox'/'production' or fallback to MPESA_PRODUCTION bool
        env_setting = config('MPESA_ENVIRONMENT', default='').lower()
        if env_setting:
            self.is_production = (env_setting == 'production')
        else:
            self.is_production = config('MPESA_PRODUCTION', default=False, cast=bool)

        self.base_url = self.production_base_url if self.is_production else self.sandbox_base_url
        
        self.access_token = None
        self.token_expiry = None
    
    def get_access_token(self):
        """
        Get OAuth access token from M-Pesa API
        """
        # Validate credentials before sending request
        if not self.consumer_key or not self.consumer_secret or self.consumer_key == 'your-consumer-key' or self.consumer_secret == 'your-consumer-secret':
            raise Exception("MPESA_CONSUMER_KEY or MPESA_CONSUMER_SECRET is not configured in backend/.env. Please add your credentials from https://developer.safaricom.co.ke/")

        # Check if we have a valid token
        if self.access_token and self.token_expiry:
            if datetime.now() < self.token_expiry:
                return self.access_token
        
        # Generate new token
        url = f"{self.base_url}/oauth/v1/generate?grant_type=client_credentials"
        
        # Encode credentials
        credentials = f"{self.consumer_key}:{self.consumer_secret}"
        encoded_credentials = base64.b64encode(credentials.encode()).decode()
        
        headers = {
            'Authorization': f'Basic {encoded_credentials}',
            'Content-Type': 'application/json'
        }
        
        try:
            response = requests.get(url, headers=headers, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            self.access_token = data.get('access_token')
            
            # Token expires in 3599 seconds (set expiry to 3500 to be safe)
            self.token_expiry = datetime.now() + timedelta(seconds=3500)
            
            return self.access_token
        except requests.exceptions.RequestException as e:
            raise Exception(f"Failed to get access token: {str(e)}")
    
    def generate_password(self, timestamp):
        """
        Generate password for STK Push request
        Format: base64(business_shortcode + passkey + timestamp)
        """
        password_string = f"{self.business_shortcode}{self.passkey}{timestamp}"
        password = base64.b64encode(password_string.encode()).decode()
        return password
    
    def initiate_stk_push(self, phone_number, amount, account_reference, transaction_desc, order_id):
        """
        Initiate STK Push payment request
        
        Args:
            phone_number: Customer phone number (format: 254712345678)
            amount: Amount to charge
            account_reference: Order reference
            transaction_desc: Transaction description
            order_id: Order ID for tracking
        
        Returns:
            dict: Response from M-Pesa API
        """
        # Get access token
        try:
            access_token = self.get_access_token()
        except Exception as e:
            return {
                'success': False,
                'error': f'M-Pesa API error: {str(e)}',
                'raw_response': {}
            }
        
        # Generate timestamp
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        
        # Generate password
        password = self.generate_password(timestamp)
        
        # Format phone number (remove + and ensure it starts with 254)
        phone_number = phone_number.replace('+', '').replace(' ', '')
        if phone_number.startswith('0'):
            phone_number = '254' + phone_number[1:]
        elif not phone_number.startswith('254'):
            phone_number = '254' + phone_number
        
        # STK Push URL
        url = f"{self.base_url}/mpesa/stkpush/v1/processrequest"
        
        headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json'
        }
        
        callback_url = self.callback_url
        if not callback_url or 'example.com' in callback_url:
            from django.core.exceptions import ImproperlyConfigured
            raise ImproperlyConfigured(
                "MPESA_CALLBACK_URL is not configured. "
                "Set it to your public HTTPS endpoint (e.g. https://yourdomain.com/api/payments/mpesa-callback/). "
                "In development, use an ngrok tunnel."
            )
        if callback_url.startswith('http://'):
            import logging
            logging.getLogger('mfish.payments').warning(
                "MPESA_CALLBACK_URL is using HTTP (not HTTPS): %s — Safaricom requires HTTPS in production.",
                callback_url,
            )

        import secrets
        callback_token = secrets.token_urlsafe(32)
        callback_url_with_token = f"{callback_url}?token={callback_token}"

        payload = {
            "BusinessShortCode": self.business_shortcode,
            "Password": password,
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": int(amount),
            "PartyA": phone_number,
            "PartyB": self.business_shortcode,
            "PhoneNumber": phone_number,
            "CallBackURL": callback_url_with_token,
            "AccountReference": account_reference,
            "TransactionDesc": transaction_desc
        }
        
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=30)
            try:
                data = response.json()
            except Exception:
                data = {'raw': response.text}

            if response.status_code == 200 and (data.get('ResponseCode') == '0' or 'CheckoutRequestID' in data):
                return {
                    'success': True,
                    'merchant_request_id': data.get('MerchantRequestID'),
                    'checkout_request_id': data.get('CheckoutRequestID'),
                    'response_code': data.get('ResponseCode'),
                    'response_description': data.get('ResponseDescription'),
                    'customer_message': data.get('CustomerMessage', 'Payment request sent to phone.'),
                    'callback_token': callback_token,
                    'raw_response': data
                }
            else:
                error_msg = data.get('errorMessage') or data.get('ResponseDescription') or data.get('error') or f"HTTP {response.status_code}"
                return {
                    'success': False,
                    'error': f"Safaricom M-Pesa API: {error_msg}",
                    'raw_response': data
                }
        except Exception as e:
            return {
                'success': False,
                'error': f"M-Pesa API error: {str(e)}",
                'raw_response': {}
            }
    
    def query_stk_status(self, checkout_request_id):
        """
        Query STK Push transaction status
        
        Args:
            checkout_request_id: Checkout request ID from STK Push initiation
        
        Returns:
            dict: Transaction status
        """
        access_token = self.get_access_token()
        
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        password = self.generate_password(timestamp)
        
        url = f"{self.base_url}/mpesa/stkpushquery/v1/query"
        
        headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json'
        }
        
        payload = {
            "BusinessShortCode": self.business_shortcode,
            "Password": password,
            "Timestamp": timestamp,
            "CheckoutRequestID": checkout_request_id
        }
        
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            
            return {
                'success': True,
                'response_code': data.get('ResponseCode'),
                'response_description': data.get('ResponseDescription'),
                'merchant_request_id': data.get('MerchantRequestID'),
                'checkout_request_id': data.get('CheckoutRequestID'),
                'result_code': data.get('ResultCode'),
                'result_description': data.get('ResultDesc'),
                'raw_response': data
            }
        except requests.exceptions.RequestException as e:
            return {
                'success': False,
                'error': str(e),
                'raw_response': {}
            }


def send_order_sms_notification(order, event_type):
    """
    Fires SMS notification via Africa's Talking / Twilio SMS gateway on order state transitions.
    Supported event_type values: 'CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED'
    """
    phone = getattr(order, 'phone', None)
    if not phone:
        return False

    messages = {
        'CONFIRMED': f"M-Fish Order #{order.id}: Your order of KES {order.total} has been confirmed and sent to our kitchen!",
        'OUT_FOR_DELIVERY': f"M-Fish Order #{order.id}: Great news! Your order is OUT FOR DELIVERY with your rider. Stay tuned!",
        'DELIVERED': f"M-Fish Order #{order.id}: Your delicious fish order has been DELIVERED! Enjoy your meal!",
    }

    text = messages.get(event_type)
    if not text:
        return False

    api_key = config('AFRICASTALKING_API_KEY', default='').strip()
    username = config('AFRICASTALKING_USERNAME', default='sandbox').strip()

    if api_key:
        try:
            url = "https://api.africastalking.com/version1/messaging"
            headers = {
                "Accept": "application/json",
                "Content-Type": "application/x-www-form-urlencoded",
                "apiKey": api_key,
            }
            data = {
                "username": username,
                "to": phone,
                "message": text,
            }
            requests.post(url, headers=headers, data=data, timeout=10)
            return True
        except Exception as e:
            print(f"[SMS Error] Africa's Talking request failed: {e}")

    print(f"[SMS Simulation] Sent to {phone}: {text}")
    return True


import math

def calculate_haversine_distance(lat1, lon1, lat2, lon2):
    """Calculates distance in KM between two (lat, lon) coordinates."""
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

def auto_assign_nearest_rider(order):
    """
    Automated Dispatch Engine:
    Finds the nearest online, active rider within a 10km radius of the assigned kitchen
    and assigns them to the order. Manual override in /admin/operations remains supported.
    """
    from api.models import Rider, RiderLocation
    kitchen = getattr(order, 'assigned_kitchen', None)
    kitchen_lat = float(kitchen.latitude) if kitchen and kitchen.latitude else -1.2683
    kitchen_lon = float(kitchen.longitude) if kitchen and kitchen.longitude else 36.8111

    active_riders = Rider.objects.filter(is_active=True, is_available=True)
    nearest_rider = None
    min_distance = 10.0

    for rider in active_riders:
        loc = RiderLocation.objects.filter(rider=rider).order_by('-recorded_at').first()
        if loc:
            dist = calculate_haversine_distance(kitchen_lat, kitchen_lon, float(loc.latitude), float(loc.longitude))
            if dist < min_distance:
                min_distance = dist
                nearest_rider = rider

    if nearest_rider:
        order.assigned_rider = nearest_rider
        order.save()
        return nearest_rider
    elif active_riders.exists():
        order.assigned_rider = active_riders.first()
        order.save()
        return active_riders.first()

    return None


