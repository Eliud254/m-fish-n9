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
        # M-Pesa API Credentials from environment variables
        self.consumer_key = config('MPESA_CONSUMER_KEY', default='')
        self.consumer_secret = config('MPESA_CONSUMER_SECRET', default='')
        self.passkey = config('MPESA_PASSKEY', default='')
        self.business_shortcode = config('MPESA_BUSINESS_SHORTCODE', default='')
        self.callback_url = config('MPESA_CALLBACK_URL', default='http://localhost:8000/api/payments/mpesa-callback/')
        
        # API URLs
        self.sandbox_base_url = 'https://sandbox.safaricom.co.ke'
        self.production_base_url = 'https://api.safaricom.co.ke'
        
        # Use sandbox for development, production for live
        self.is_production = config('MPESA_PRODUCTION', default=False, cast=bool)
        self.base_url = self.production_base_url if self.is_production else self.sandbox_base_url
        
        self.access_token = None
        self.token_expiry = None
    
    def get_access_token(self):
        """
        Get OAuth access token from M-Pesa API
        """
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
        access_token = self.get_access_token()
        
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
        
        payload = {
            "BusinessShortCode": self.business_shortcode,
            "Password": password,
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": int(amount),
            "PartyA": phone_number,
            "PartyB": self.business_shortcode,
            "PhoneNumber": phone_number,
            "CallBackURL": self.callback_url,
            "AccountReference": account_reference,
            "TransactionDesc": transaction_desc
        }
        
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            
            # Return response data
            return {
                'success': True,
                'merchant_request_id': data.get('MerchantRequestID'),
                'checkout_request_id': data.get('CheckoutRequestID'),
                'response_code': data.get('ResponseCode'),
                'response_description': data.get('ResponseDescription'),
                'customer_message': data.get('CustomerMessage'),
                'raw_response': data
            }
        except requests.exceptions.RequestException as e:
            error_message = str(e)
            try:
                if hasattr(e, 'response') and e.response:
                    error_data = e.response.json()
                    error_message = error_data.get('errorMessage', error_message)
            except:
                pass
            
            return {
                'success': False,
                'error': error_message,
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
