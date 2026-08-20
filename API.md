# Casi-Check API Documentation

## Base URL

```
https://yourdomain.com/api
```

## Authentication

### Admin Routes

Admin-only endpoints are protected by session tokens sent as HTTP-only cookies. Session tokens are valid for 12 hours.

To authenticate:
1. Call POST `/auth/login` with credentials
2. Receive session cookie automatically
3. Send requests with session cookie (automatic in browsers)

### Customer Routes

Customer endpoints do not require authentication. Customer identity is tracked via order reference numbers.

## Rate Limiting

API requests are rate-limited to prevent abuse:

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/api/checkout` | 10 requests | 1 minute |
| `/api/search` | 30 requests | 1 minute |
| `/api/products` | 20 requests | 1 minute |
| `/api/payments/callback` | 100 requests | 1 minute |
| `/api/orders` | 15 requests | 1 minute |

**Response on rate limit**: HTTP 429 with `Retry-After` header.

## Security Headers

All API responses include security headers:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=31536000
```

## Endpoints

### Checkout

#### POST /checkout

Initialize a checkout and payment process.

**Request**:
```json
{
  "email": "customer@example.com",
  "name": "John Doe",
  "phone": "+234801234567",
  "items": [
    {
      "productId": "550e8400-e29b-41d4-a716-446655440000",
      "quantity": 2,
      "price": 15000
    }
  ]
}
```

**Validation**:
- Email must be valid email format
- Name: 2-100 characters
- Phone: optional, 10+ digits
- Items: at least 1 item required
- Quantity: 1-1000 per item
- Price: must be positive

**Success Response** (200):
```json
{
  "success": true,
  "orderId": "clx123456789abcdef",
  "reference": "ORD-1693521600000-abc12345",
  "total": 30000,
  "authorizationUrl": "https://checkout.paystack.com/..."
}
```

**Error Response** (400/429/500):
```json
{
  "success": false,
  "error": "Too many requests. Please try again later.",
  "details": {
    "email": "Invalid email address",
    "quantity": "Quantity must be at least 1"
  }
}
```

**Status Codes**:
- 200: Success
- 400: Validation error (see `details` for field errors)
- 429: Rate limit exceeded (check `Retry-After` header)
- 500: Server error

---

### Payment Verification

#### GET /payments/verify

Verify payment status after customer redirects from Paystack.

**Query Parameters**:
- `reference` (required): Order reference from checkout

**Example**:
```
GET /api/payments/verify?reference=ORD-1693521600000-abc12345
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "Payment verified successfully"
}
```

**Error Response** (400/500):
```json
{
  "success": false,
  "error": "Payment could not be verified"
}
```

---

#### POST /payments/callback

Webhook endpoint for Paystack payment status updates.

**Webhook Signature Verification**:
All callbacks include `x-paystack-signature` header. Verify in production:

```typescript
const signature = req.headers['x-paystack-signature'];
const hash = crypto
  .createHmac('sha512', PAYSTACK_SECRET)
  .update(JSON.stringify(body))
  .digest('hex');
const isValid = hash === signature;
```

**Request Body**:
```json
{
  "event": "charge.success",
  "data": {
    "reference": "ORD-1693521600000-abc12345",
    "status": "success",
    "amount": 3000000,
    "customer": {
      "email": "customer@example.com"
    }
  }
}
```

**Response** (200):
```json
{
  "success": true,
  "orderId": "clx123456789abcdef",
  "status": "PAID",
  "verified": true
}
```

---

### Products

#### GET /products

Fetch all active products with optional filtering.

**Query Parameters**:
- `category` (optional): UUID of category to filter by
- `limit` (optional, default: 10): Results per page (1-100)
- `offset` (optional, default: 0): Results offset for pagination

**Example**:
```
GET /api/products?category=550e8400-e29b-41d4-a716-446655440000&limit=20&offset=0
```

**Response** (200):
```json
{
  "success": true,
  "products": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "Premium Headphones",
      "description": "High-quality wireless headphones with noise cancellation",
      "price": 25000,
      "stock": 50,
      "imageUrl": "https://cdn.example.com/images/headphones.jpg",
      "category": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "Electronics"
      }
    }
  ],
  "total": 150,
  "limit": 20,
  "offset": 0
}
```

---

#### GET /products/[productId]

Fetch a single product by ID.

**Example**:
```
GET /api/products/550e8400-e29b-41d4-a716-446655440001
```

**Response** (200):
```json
{
  "success": true,
  "product": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "name": "Premium Headphones",
    "description": "High-quality wireless headphones with noise cancellation",
    "price": 25000,
    "stock": 50,
    "imageUrl": "https://cdn.example.com/images/headphones.jpg",
    "category": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Electronics"
    },
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### Search

#### GET /search

Full-text search across product names and descriptions.

**Query Parameters**:
- `q` (required): Search query (1-100 characters)
- `category` (optional): Filter by category UUID
- `limit` (optional, default: 10): Results count (1-100)
- `offset` (optional, default: 0): Pagination offset

**Example**:
```
GET /api/search?q=wireless&category=550e8400-e29b-41d4-a716-446655440000&limit=10
```

**Response** (200):
```json
{
  "success": true,
  "results": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "Wireless Headphones",
      "description": "Premium wireless headphones...",
      "price": 25000,
      "category": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "Electronics"
      }
    }
  ],
  "total": 5,
  "processingTimeMs": 12
}
```

---

### Orders

#### GET /orders/[reference]

Fetch order details and tracking information.

**Example**:
```
GET /api/orders/ORD-1693521600000-abc12345
```

**Response** (200):
```json
{
  "success": true,
  "order": {
    "id": "clx123456789abcdef",
    "orderNumber": "ORD-1693521600000-abc12345",
    "status": "SHIPPED",
    "subtotal": 30000,
    "shippingFee": 0,
    "total": 30000,
    "createdAt": "2024-01-15T10:30:00Z",
    "customer": {
      "name": "John Doe",
      "email": "customer@example.com",
      "phone": "+234801234567"
    },
    "items": [
      {
        "productId": "550e8400-e29b-41d4-a716-446655440001",
        "productName": "Wireless Headphones",
        "quantity": 2,
        "price": 15000
      }
    ],
    "statusHistory": [
      { "status": "PENDING", "timestamp": "2024-01-15T10:30:00Z" },
      { "status": "PAID", "timestamp": "2024-01-15T10:35:00Z" },
      { "status": "PROCESSING", "timestamp": "2024-01-15T11:00:00Z" },
      { "status": "SHIPPED", "timestamp": "2024-01-15T14:00:00Z" }
    ]
  }
}
```

---

### Admin Routes

#### POST /admin/login

Authenticate as admin.

**Request**:
```json
{
  "email": "admin@example.com",
  "password": "your-secure-password"
}
```

**Response** (200):
```json
{
  "success": true,
  "user": {
    "id": "admin123",
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

Session cookie is automatically set. Send subsequent requests with this cookie.

---

#### POST /admin/products

Create a new product (admin only).

**Request**:
```json
{
  "name": "New Product",
  "description": "Product description",
  "price": 15000,
  "stock": 100,
  "categoryId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response** (200):
```json
{
  "success": true,
  "product": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "name": "New Product",
    "price": 15000,
    "stock": 100
  }
}
```

---

#### PUT /admin/products/[productId]

Update a product (admin only).

**Request**:
```json
{
  "name": "Updated Product",
  "price": 18000,
  "stock": 75
}
```

**Response** (200):
```json
{
  "success": true,
  "product": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "name": "Updated Product",
    "price": 18000
  }
}
```

---

#### DELETE /admin/products/[productId]

Delete a product (admin only).

**Response** (200):
```json
{
  "success": true,
  "message": "Product deleted"
}
```

---

#### PATCH /admin/orders/[orderId]

Update order status (admin only).

**Request**:
```json
{
  "status": "SHIPPED"
}
```

**Valid Statuses**: `PENDING`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`

**Response** (200):
```json
{
  "success": true,
  "status": "SHIPPED"
}
```

Customer receives email notification on status change.

---

## Error Handling

### Common Error Responses

**Validation Error** (400):
```json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "email": "Invalid email address",
    "quantity": "Quantity must be at least 1"
  }
}
```

**Rate Limited** (429):
```json
{
  "success": false,
  "error": "Too many requests. Please try again later."
}
```

Headers include: `Retry-After: 45` (seconds to wait)

**Not Found** (404):
```json
{
  "success": false,
  "error": "Resource not found"
}
```

**Unauthorized** (401):
```json
{
  "success": false,
  "error": "Authentication required"
}
```

**Server Error** (500):
```json
{
  "success": false,
  "error": "An unexpected error occurred"
}
```

---

## Examples

### Complete Checkout Flow

1. **Create checkout**:
```bash
curl -X POST https://yourdomain.com/api/checkout \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@example.com",
    "name": "John Doe",
    "items": [
      {
        "productId": "550e8400-e29b-41d4-a716-446655440001",
        "quantity": 2,
        "price": 15000
      }
    ]
  }'
```

2. **Redirect to Paystack**: Use `authorizationUrl` from response

3. **Verify payment**:
```bash
curl https://yourdomain.com/api/payments/verify?reference=ORD-1693521600000-abc12345
```

4. **Check order status**:
```bash
curl https://yourdomain.com/api/orders/ORD-1693521600000-abc12345
```

---

## Support

For API issues:
- Check error response for details
- Review error logs in deployment dashboard
- Contact support: support@casi-check.com
