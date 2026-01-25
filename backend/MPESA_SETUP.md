# M-Pesa STK Push Integration Setup Guide

## Overview

This backend implements M-Pesa STK Push (Lipa na M-Pesa Online) for processing payments. The integration uses the Safaricom Daraja API.

## Prerequisites

1. **Safaricom Developer Account**: Sign up at https://developer.safaricom.co.ke/
2. **M-Pesa Business Account**: You need an active M-Pesa business account
3. **Test Credentials**: For sandbox testing, use test credentials from the developer portal

## Setup Instructions

### 1. Get M-Pesa API Credentials

1. Log in to https://developer.safaricom.co.ke/
2. Go to "My Apps" and create a new app
3. Note down:
   - **Consumer Key**
   - **Consumer Secret**
   - **Business Short Code** (Paybill or Till Number)
   - **Passkey** (for STK Push)

### 2. Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Django Settings
SECRET_KEY=your-secret-key-here
DEBUG=True

# M-Pesa API Credentials
MPESA_CONSUMER_KEY=your-consumer-key-here
MPESA_CONSUMER_SECRET=your-consumer-secret-here
MPESA_BUSINESS_SHORTCODE=174379  # Use 174379 for sandbox
MPESA_PASSKEY=your-passkey-here
MPESA_PRODUCTION=False  # Set to True for production
MPESA_CALLBACK_URL=http://localhost:8000/api/payments/mpesa-callback/
```

### 3. Sandbox Test Credentials

For testing in sandbox mode, you can use:

- **Business Short Code**: `174379` (Safaricom test shortcode)
- **Test Phone Numbers**: Use numbers from the developer portal
- **Test Passkey**: Available in the developer portal

### 4. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 5. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 6. Start the Server

```bash
python manage.py runserver
```

## API Endpoints

### 1. Initiate Payment (STK Push)

**Endpoint**: `POST /api/payments/initiate/`

**Request Body**:
```json
{
  "order_id": "ORD-123456",
  "phone_number": "254712345678"
}
```

**Response** (Success):
```json
{
  "success": true,
  "message": "Success. Request accepted for processing",
  "transaction_id": "TXN-1234567890",
  "checkout_request_id": "ws_CO_1234567890",
  "merchant_request_id": "12345-12345-12345"
}
```

**Response** (Error):
```json
{
  "success": false,
  "error": "Error message",
  "transaction_id": "TXN-1234567890"
}
```

### 2. Check Payment Status

**Endpoint**: `GET /api/payments/status/<order_id>/`

**Response**:
```json
{
  "order_id": "ORD-123456",
  "payment_status": "completed",
  "order_status": "processing",
  "total": 500.00,
  "transaction": {
    "id": "TXN-1234567890",
    "status": "completed",
    "amount": 500.00,
    "phone_number": "254712345678",
    "mpesa_receipt_number": "QAB1234567",
    "created_at": "2024-01-23T10:30:00Z"
  }
}
```

### 3. M-Pesa Callback (Internal)

**Endpoint**: `POST /api/payments/mpesa-callback/`

This endpoint is called by M-Pesa to notify about payment status. It's automatically handled by the system.

## Payment Flow

1. **Order Creation**: Customer creates an order via `/api/orders/`
2. **Payment Initiation**: Frontend calls `/api/payments/initiate/` with order_id and phone_number
3. **STK Push**: System sends STK Push request to customer's phone
4. **Customer Action**: Customer enters M-Pesa PIN on their phone
5. **Callback**: M-Pesa sends callback to `/api/payments/mpesa-callback/`
6. **Status Update**: Order and transaction status are updated automatically
7. **Status Check**: Frontend can poll `/api/payments/status/<order_id>/` to check payment status

## Database Models

### PaymentTransaction

Stores all payment transaction details:

- `id`: Unique transaction ID
- `order`: Foreign key to Order
- `mpesa_request_id`: M-Pesa request ID
- `checkout_request_id`: Checkout request ID
- `phone_number`: Customer phone number
- `amount`: Payment amount
- `status`: Transaction status (pending, initiated, processing, completed, failed, cancelled)
- `mpesa_receipt_number`: M-Pesa receipt number (after successful payment)
- `result_code`: M-Pesa result code
- `result_description`: Result description from M-Pesa
- `callback_metadata`: Full callback data from M-Pesa

### Order Updates

The Order model now includes:

- `payment_status`: Payment status (pending, initiated, processing, completed, failed, cancelled)
- Automatically updated when payment is processed

## Testing

### Sandbox Testing

1. Use sandbox credentials from Safaricom Developer Portal
2. Use test phone numbers provided in the portal
3. Set `MPESA_PRODUCTION=False` in `.env`
4. Use callback URL: `http://localhost:8000/api/payments/mpesa-callback/`

### Production Setup

1. Get production credentials from Safaricom
2. Set `MPESA_PRODUCTION=True` in `.env`
3. Update callback URL to your production domain
4. Ensure your server is accessible from the internet (for callbacks)

## Security Notes

1. **Never commit `.env` file** - It contains sensitive credentials
2. **Use HTTPS in production** - M-Pesa requires secure connections
3. **Validate callbacks** - Verify callback authenticity in production
4. **Store credentials securely** - Use environment variables or secret management

## Troubleshooting

### Common Issues

1. **"Invalid credentials"**: Check Consumer Key and Secret
2. **"Callback not received"**: Ensure your server is accessible from internet
3. **"STK Push not received"**: Verify phone number format (254XXXXXXXXX)
4. **"Token expired"**: System automatically refreshes tokens

### Debug Mode

Set `DEBUG=True` in `.env` to see detailed error messages in development.

## Next Steps

After backend setup:
1. Test payment flow with sandbox credentials
2. Integrate frontend to call payment endpoints
3. Set up production credentials when ready
4. Configure webhook/callback URL in production
