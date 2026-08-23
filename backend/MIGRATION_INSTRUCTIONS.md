# Database Migration Instructions

## Problem
The error "no such table: api_product" means the database tables haven't been created yet.

## Solution

### Step 1: Stop the Django Server
If the Django server is running, stop it by pressing `Ctrl+C` in the terminal where it's running.

### Step 2: Run Migrations
Open a terminal in the `backend` directory and run:

```bash
cd backend
python manage.py migrate
```

### Step 3: If you get "disk I/O error"
This usually happens because:
- The Django server is still running (make sure it's stopped)
- OneDrive is syncing the database file (pause OneDrive sync temporarily)

### Step 4: Start the Server Again
After migrations succeed, start the server:

```bash
python manage.py runserver
```

## What This Does
The `migrate` command will create all the necessary database tables:
- `api_product` - for products
- `api_order` - for orders  
- `api_customer` - for customers
- `api_paymenttransaction` - for payment transactions

After running migrations successfully, you should be able to:
- Create products
- View products
- Update products
- Delete products
