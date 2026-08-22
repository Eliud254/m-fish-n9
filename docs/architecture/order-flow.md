# Order Flow — M-Fish Platform

## Complete Order Lifecycle

```
Customer (customer-web)
   │
   ▼
Browse Menu & Add to Cart
   │
   ▼
Enter Delivery Address
   │
   ▼
Checkout → POST /api/orders/
   │
   ▼
Order Created [Status: PENDING]
   │
   ▼
M-Pesa Payment Initiated [Status: PAYMENT_PENDING]
   │
   ▼
Payment Confirmed [Status: CONFIRMED]
   │
   ▼
Kitchen Receives Order (kitchen-web) [Status: CONFIRMED]
   │
   ▼
Kitchen Accepts Order [Status: ACCEPTED]
   │
   ▼
Kitchen Prepares Food [Status: PREPARING]
   │
   ▼
Food Ready for Pickup [Status: READY_FOR_PICKUP]
   │
   ▼
Dispatch Engine Assigns Rider [Status: RIDER_ASSIGNED]
   │
   ▼
Rider Navigates to Kitchen (rider-pwa)
   │
   ▼
Rider Picks Up Order [Status: PICKED_UP]
   │
   ▼
Rider En Route to Customer [Status: OUT_FOR_DELIVERY]
   │
   ▼
Customer Receives Order [Status: DELIVERED]
   │
   ▼
Order Completed ✓
```

## Order Status Enum

Defined in `packages/types/index.ts` and mirrored in the Django backend:

```typescript
enum OrderStatus {
  PENDING           // Just created, not yet paid
  PAYMENT_PENDING   // Payment initiated
  CONFIRMED         // Payment received
  ACCEPTED          // Kitchen accepted
  PREPARING         // Kitchen is cooking
  READY_FOR_PICKUP  // Food ready, waiting for rider
  RIDER_ASSIGNED    // Rider dispatched
  PICKED_UP         // Rider collected the order
  OUT_FOR_DELIVERY  // Rider heading to customer
  DELIVERED         // Customer received order
  CANCELLED         // Order cancelled (any stage)
}
```

## Kitchen Assignment (Current)

For now, kitchens are manually assigned or default to the first available kitchen.

The architecture supports evolving this into an automated dispatch system based on:
- Customer location proximity
- Kitchen availability / capacity
- Product availability
- Estimated preparation time

## Rider Assignment (Current)

Riders are manually dispatched by admin or self-assigned via the Rider PWA.

The architecture supports evolving this into:
- Automated nearest-rider dispatch
- Push notifications
- Real-time location matching
