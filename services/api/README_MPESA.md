# M-Pesa STK Push Backend - Quick Start

## ✅ What's Been Implemented

1. **M-Pesa STK Push Service** (`api/services.py`)
   - OAuth token management
   - STK Push initiation
   - Transaction status querying

2. **Payment Models** (`api/models.py`)
   - `PaymentTransaction` model to track all payments
   - Updated `Order` model with `payment_status` field

3. **Payment API Endpoints** (`api/payment_views.py`)
   - `POST /api/payments/initiate/` - Initiate STK Push
   - `GET /api/payments/status/<order_id>/` - Check payment status
   - `POST /api/payments/mpesa-callback/` - M-Pesa callback handler

4. **Admin Interface**
   - PaymentTransaction admin panel
   - Order payment status tracking

## 🚀 Setup Steps

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment

Create `.env` file in `backend/` directory:

```env
SECRET_KEY=your-secret-key
DEBUG=True

# M-Pesa Credentials (Get from https://developer.safaricom.co.ke/)
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_BUSINESS_SHORTCODE=174379  # 174379 for sandbox
MPESA_PASSKEY=your-passkey
MPESA_PRODUCTION=False  # True for production
MPESA_CALLBACK_URL=http://localhost:8000/api/payments/mpesa-callback/
```

### 3. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Start Server

```bash
python manage.py runserver
```

## 📡 API Usage

### Initiate Payment

```bash
POST /api/payments/initiate/
Content-Type: application/json

{
  "order_id": "ORD-123456",
  "phone_number": "254712345678"
}
```

### Check Payment Status

```bash
GET /api/payments/status/ORD-123456/
```

## 🔄 Payment Flow

1. Customer creates order → Order saved with `payment_status='pending'`
2. Frontend calls `/api/payments/initiate/` with order_id and phone_number
3. Backend sends STK Push to customer's phone
4. Customer enters PIN on phone
5. M-Pesa sends callback to `/api/payments/mpesa-callback/`
6. Backend updates order and transaction status
7. Frontend polls `/api/payments/status/<order_id>/` to check status

## 📝 Next Steps for Integration

1. **Frontend Integration**: Update checkout page to call payment endpoints
2. **Status Polling**: Implement polling mechanism to check payment status
3. **Error Handling**: Add proper error messages and retry logic
4. **Production Setup**: Configure production M-Pesa credentials

See `MPESA_SETUP.md` for detailed setup instructions.
