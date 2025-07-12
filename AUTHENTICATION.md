# Authentication System Documentation

## Overview

This application implements a unified authentication system that separates regular users from admin users with proper role-based access control.

## User Types

### 1. Regular Users
- **Role**: `user`
- **Access**: Public pages, menu, checkout
- **Registration**: Can sign up through `/register`
- **Login**: Can login through `/login`
- **Storage**: User data stored in `localStorage` as "user" and in cookies

### 2. Admin Users
- **Role**: `admin`
- **Access**: Admin dashboard, all admin routes
- **Login**: Can only login through `/admin/login`
- **Storage**: Admin data stored in `localStorage` as "adminUser" and in cookies

## Authentication Flow

### Regular User Flow
1. User visits `/register` or `/login`
2. User provides credentials
3. System validates and creates/authenticates user
4. User is redirected to `/menu`
5. User can access public pages and checkout

### Admin User Flow
1. Admin visits `/admin/login`
2. Admin provides admin credentials
3. System validates admin credentials
4. Admin is redirected to `/admin` dashboard
5. Admin can access all admin routes

## Security Features

### Route Protection
- **Client-side**: `AdminRouteGuard` component protects admin routes
- **Server-side**: Middleware (`middleware.ts`) provides additional protection
- **Automatic redirects**: Unauthorized users are redirected appropriately

### Session Management
- **LocalStorage**: Stores user/admin data for client-side access
- **Cookies**: Stores authentication data for server-side validation
- **Automatic cleanup**: Logout clears both localStorage and cookies

## Admin Credentials (Demo)
- **Email**: `admin@witztechnologies.com`
- **Password**: `admin123`

## File Structure

```
components/
├── auth-context.tsx          # Unified authentication context
├── admin-route-guard.tsx     # Route protection for admin pages
└── admin/
    └── sidebar.tsx           # Updated to use unified auth

app/
├── admin/
│   ├── layout.tsx           # Protected admin layout
│   └── login/
│       └── page.tsx         # Admin login page
├── login/
│   └── page.client.tsx      # Regular user login
└── register/
    └── page.client.tsx      # User registration

middleware.ts                 # Server-side route protection
```

## How It Works

### 1. Authentication Context
The `AuthProvider` wraps the entire application and provides:
- User state management
- Login/logout functions
- Role-based access control
- Automatic session restoration

### 2. Route Protection
- **AdminRouteGuard**: Wraps admin layout to prevent unauthorized access
- **Middleware**: Server-side protection for admin routes
- **Automatic redirects**: Users are redirected based on their role and authentication status

### 3. Session Management
- **Login**: Sets both localStorage and cookies
- **Logout**: Clears both localStorage and cookies
- **Session restoration**: Automatically restores user session on page load

## Testing the System

### Test Regular User Access
1. Visit `/register` and create a new account
2. Login with regular user credentials
3. Try to access `/admin` - should be redirected to home page
4. Verify you can access `/menu` and other public pages

### Test Admin Access
1. Visit `/admin/login`
2. Login with admin credentials: `admin@witztechnologies.com` / `admin123`
3. Verify you can access `/admin` dashboard
4. Try to access regular user pages - should work normally

### Test Unauthorized Access
1. Without logging in, try to access `/admin`
2. Should be redirected to `/admin/login`
3. With regular user login, try to access `/admin`
4. Should be redirected to home page

## Security Notes

- This is a demo implementation using localStorage and cookies
- In production, implement proper backend authentication with JWT tokens
- Use HTTPS in production for secure cookie transmission
- Implement proper password hashing and validation
- Add rate limiting for login attempts
- Consider implementing 2FA for admin accounts 