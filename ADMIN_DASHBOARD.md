# Admin Dashboard Guide

## Access the Admin Dashboard

1. **Navigate to**: `/admin/login`
2. **Login Credentials**:
   - Email: `admin@mfish.com`
   - Password: `admin123`

## Dashboard Features

### 1. Dashboard Overview (`/admin`)
- View key metrics: Total Revenue, Orders, Customers, Products
- See recent orders with status badges
- Order status summary (Pending, Processing, Completed)
- Real-time statistics

### 2. Orders Management (`/admin/orders`)
- View all customer orders
- Search orders by ID, customer name, or email
- Filter by status (All, Pending, Processing, Completed)
- Update order status (Processing, Completed, Cancel)
- View order details including items, customer info, and delivery address

### 3. Products Management (`/admin/products`)
- View all products in catalog
- Search products by name, description, or category
- See product details: price, stock, category, popularity
- Edit and delete products (UI ready for backend integration)
- Add new products (UI ready)

### 4. Customers Management (`/admin/customers`)
- View all customers
- Search by name, email, or phone
- See customer details: contact info, total orders, total spent
- Track customer purchase history

### 5. Analytics (`/admin/analytics`)
- Monthly revenue and order comparisons
- Today's performance metrics
- Top selling products
- Customer statistics
- Growth trends and percentages

## Features

✅ **Authentication**: Secure admin login with role-based access
✅ **Route Protection**: Admin routes are protected - non-admin users are redirected
✅ **Responsive Design**: Works on desktop, tablet, and mobile
✅ **Real-time Updates**: Order status updates reflect immediately
✅ **Search & Filter**: Easy to find orders, products, and customers
✅ **Clean UI**: Modern, professional interface matching M-Fish brand

## Navigation

- Use the sidebar to navigate between sections
- Mobile-friendly hamburger menu for smaller screens
- Logout button in sidebar footer

## Notes

- Currently uses mock data for demonstration
- Ready for backend API integration
- All CRUD operations have UI components ready
- Status updates work in real-time (frontend only)

## Next Steps (Backend Integration)

When you're ready to connect to a backend:
1. Replace mock data with API calls
2. Implement real authentication
3. Add database persistence for orders, products, and customers
4. Connect analytics to real data sources
