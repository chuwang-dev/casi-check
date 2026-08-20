# Database Schema Documentation

## Overview

This document describes the Casi-Check PostgreSQL database schema managed by Prisma ORM. The database stores data for alumni verification, product catalog, inventory management, customer orders, and payment tracking.

## Database Connection

**ORM**: Prisma 7.9.1
**Database**: PostgreSQL
**Connection String**: `DATABASE_URL` environment variable

### Connection String Format

```
postgresql://[user]:[password]@[host]:[port]/[database]?schema=public
```

**Example**:
```
postgresql://admin:secure_password@db.example.com:5432/casi_check?schema=public
```

## Tables

### User (Alumni Registration)

Stores alumni user accounts with verification status.

```sql
CREATE TABLE "User" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role Enum('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| id | UUID | ✓ | Unique user identifier |
| email | String | ✓ | Email address (unique) |
| password | String | ✓ | Hashed password (bcrypt) |
| role | Enum | ✓ | USER or ADMIN |
| createdAt | DateTime | ✓ | Account creation timestamp |
| updatedAt | DateTime | ✓ | Last update timestamp |

**Indexes**:
- `email` (unique) - Fast email lookups during login
- `role` - Filter admin accounts

**Relationships**:
- Has one `Profile` (1:1)

**Security**:
- Passwords are hashed with bcrypt before storage
- Email is unique to prevent duplicate accounts
- Password never returned in queries

---

### Profile (Alumni Details)

Stores alumni educational credentials and verification status.

```sql
CREATE TABLE "Profile" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  userId UUID UNIQUE NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  graduationYear INT NOT NULL CHECK (graduationYear >= 1950 AND graduationYear <= 2100),
  degree VARCHAR(100) NOT NULL,
  major VARCHAR(100) NOT NULL,
  verificationStatus Enum('PENDING', 'VERIFIED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| id | UUID | ✓ | Profile identifier |
| userId | UUID | ✓ | Foreign key to User |
| firstName | String | ✓ | Alumni first name |
| lastName | String | ✓ | Alumni last name |
| graduationYear | Int | ✓ | Year of graduation (1950-2100) |
| degree | String | ✓ | Degree type (e.g., "Bachelor's", "Master's") |
| major | String | ✓ | Field of study |
| verificationStatus | Enum | ✓ | Verification state |
| createdAt | DateTime | ✓ | Profile creation timestamp |
| updatedAt | DateTime | ✓ | Last update timestamp |

**Verification Statuses**:
- `PENDING` - Awaiting admin verification
- `VERIFIED` - Credentials confirmed by admin
- `REJECTED` - Credentials invalid, user must resubmit

**Indexes**:
- `userId` (unique) - One profile per user
- `verificationStatus` - Filter by status in admin dashboard
- `graduationYear` - Query alumni by class year

**Relationships**:
- Belongs to `User` (1:1)

---

### Product

Stores product catalog with pricing and inventory.

```sql
CREATE TABLE "Product" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(12, 2) NOT NULL CHECK (price > 0),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  imageUrl VARCHAR(500),
  categoryId UUID NOT NULL REFERENCES "Category"(id) ON DELETE RESTRICT,
  status Enum('ACTIVE', 'INACTIVE', 'DISCONTINUED') NOT NULL DEFAULT 'ACTIVE',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| id | UUID | ✓ | Product identifier |
| name | String | ✓ | Product name (2-100 chars) |
| description | String | ✓ | Detailed description (10-1000 chars) |
| price | Decimal | ✓ | Price in Naira (₦) |
| stock | Int | ✓ | Available quantity |
| imageUrl | String | Optional | CDN image URL (R2) |
| categoryId | UUID | ✓ | Foreign key to Category |
| status | Enum | ✓ | ACTIVE/INACTIVE/DISCONTINUED |
| createdAt | DateTime | ✓ | Product creation timestamp |
| updatedAt | DateTime | ✓ | Last update timestamp |

**Product Statuses**:
- `ACTIVE` - Visible in storefront and search
- `INACTIVE` - Hidden from customers
- `DISCONTINUED` - No longer available

**Indexes**:
- `categoryId` - Join products to categories
- `status` - Filter active products for storefront
- `name` - Full-text search in Meilisearch

**Relationships**:
- Belongs to `Category` (many:1)
- Has many `OrderItem` (1:many)

**Note**: Prices stored as DECIMAL to avoid floating-point precision issues with currency.

---

### Category

Stores product categories for organization and filtering.

```sql
CREATE TABLE "Category" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  imageUrl VARCHAR(500),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| id | UUID | ✓ | Category identifier |
| name | String | ✓ | Category name (2-50 chars, unique) |
| description | String | Optional | Category description |
| imageUrl | String | Optional | Category image URL (R2) |
| createdAt | DateTime | ✓ | Creation timestamp |
| updatedAt | DateTime | ✓ | Last update timestamp |

**Indexes**:
- `name` (unique) - Fast category lookups

**Relationships**:
- Has many `Product` (1:many)

**Cascade Rules**:
- If category is deleted, products in it are not deleted (RESTRICT on delete)

---

### Customer

Stores customer information for orders.

```sql
CREATE TABLE "Customer" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| id | UUID | ✓ | Customer identifier |
| name | String | ✓ | Full name |
| email | String | ✓ | Email address (unique) |
| phone | String | Optional | Phone number |
| createdAt | DateTime | ✓ | First order timestamp |
| updatedAt | DateTime | ✓ | Last update timestamp |

**Indexes**:
- `email` (unique) - Find customer by email
- `createdAt` - Query new customers

**Relationships**:
- Has many `Order` (1:many)

**Note**: Customers are created or updated via upsert on checkout (don't require registration).

---

### Order

Stores customer orders with payment and status tracking.

```sql
CREATE TABLE "Order" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  orderNumber VARCHAR(50) NOT NULL UNIQUE,
  customerId UUID NOT NULL REFERENCES "Customer"(id) ON DELETE CASCADE,
  subtotal DECIMAL(12, 2) NOT NULL,
  shippingFee DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total DECIMAL(12, 2) NOT NULL,
  status Enum('PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| id | UUID | ✓ | Order identifier |
| orderNumber | String | ✓ | Unique order reference (e.g., ORD-123456789) |
| customerId | UUID | ✓ | Foreign key to Customer |
| subtotal | Decimal | ✓ | Total before shipping (₦) |
| shippingFee | Decimal | ✓ | Shipping cost (currently 0) |
| total | Decimal | ✓ | Final order total (₦) |
| status | Enum | ✓ | Order state (see below) |
| createdAt | DateTime | ✓ | Order creation timestamp |
| updatedAt | DateTime | ✓ | Last status update timestamp |

**Order Statuses** (Workflow):
1. `PENDING` - Order created, awaiting payment
2. `PAID` - Payment confirmed via Paystack
3. `PROCESSING` - Order being prepared for shipment
4. `SHIPPED` - Order left warehouse
5. `DELIVERED` - Received by customer
6. `CANCELLED` - Order cancelled

**Indexes**:
- `orderNumber` (unique) - Fast order lookup by reference
- `customerId` - Find all orders for a customer
- `status` - Filter orders by status in admin dashboard
- `createdAt` - Query recent orders

**Relationships**:
- Belongs to `Customer` (many:1)
- Has many `OrderItem` (1:many, cascade delete)

**Cascade Rules**:
- If customer is deleted, all their orders are deleted

---

### OrderItem

Stores line items within orders (junction table).

```sql
CREATE TABLE "OrderItem" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  orderId UUID NOT NULL REFERENCES "Order"(id) ON DELETE CASCADE,
  productId UUID NOT NULL REFERENCES "Product"(id),
  quantity INT NOT NULL CHECK (quantity > 0),
  price DECIMAL(12, 2) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| id | UUID | ✓ | Line item identifier |
| orderId | UUID | ✓ | Foreign key to Order |
| productId | UUID | ✓ | Foreign key to Product |
| quantity | Int | ✓ | Number of units ordered |
| price | Decimal | ✓ | Unit price at time of order (₦) |
| createdAt | DateTime | ✓ | Creation timestamp |

**Indexes**:
- `orderId` - Fetch all items in an order
- `productId` - Track which products are popular

**Relationships**:
- Belongs to `Order` (many:1, cascade delete)
- Belongs to `Product` (many:1)

**Note**: 
- Price is stored at order time to preserve price history
- Quantity of 0 is not allowed (CHECK constraint)
- If order is deleted, all items are deleted

---

## Enums

### VerificationStatus

User verification states for alumni registration.

```typescript
enum VerificationStatus {
  PENDING   // Waiting for admin review
  VERIFIED  // Admin confirmed credentials
  REJECTED  // Admin rejected, user can resubmit
}
```

### UserRole

User permission levels.

```typescript
enum UserRole {
  USER   // Customer/Alumni
  ADMIN  // Administrator (can manage products, orders, verifications)
}
```

### ProductStatus

Product catalog visibility states.

```typescript
enum ProductStatus {
  ACTIVE         // Visible in storefront
  INACTIVE       // Hidden from customers
  DISCONTINUED   // No longer available
}
```

### OrderStatus

Order lifecycle states.

```typescript
enum OrderStatus {
  PENDING      // Awaiting payment
  PAID         // Payment confirmed
  PROCESSING   // Being prepared
  SHIPPED      // In transit
  DELIVERED    // Delivered to customer
  CANCELLED    // Order cancelled
}
```

---

## Key Relationships

### Relationship Diagram

```
User (1) ──────────── (1) Profile
                       ├─ verificationStatus
                       └─ graduationYear

Category (1) ──────── (many) Product
             ├─ products count
             └─ products

Product (1) ──────── (many) OrderItem
            ├─ price
            └─ stock

Customer (1) ──────── (many) Order
             ├─ orders count
             └─ createdAt

Order (1) ──────── (many) OrderItem
          ├─ status
          ├─ total
          └─ createdAt
```

### Data Flow

**Alumni Registration**:
1. User registers → `User` created
2. Profile added → `Profile` created (status: PENDING)
3. Admin reviews → `Profile.verificationStatus` updated

**Product Management**:
1. Create category → `Category` created
2. Create product → `Product` created (assigned to category)
3. Upload image → `Product.imageUrl` set to R2 URL
4. Update stock → `Product.stock` incremented/decremented

**Order Processing**:
1. Customer checks out → `Order` created (status: PENDING)
2. Items added → `OrderItem` records created
3. Payment succeeds → `Order.status` → PAID
4. Admin updates status → Email sent to customer
5. Order completed → `Order.status` → DELIVERED

---

## Query Patterns

### Common Queries

**Get all active products with category**:
```sql
SELECT p.*, c.name as category_name
FROM "Product" p
JOIN "Category" c ON p."categoryId" = c.id
WHERE p.status = 'ACTIVE'
ORDER BY p."createdAt" DESC;
```

**Find pending verifications**:
```sql
SELECT u.email, pr.*
FROM "Profile" pr
JOIN "User" u ON pr."userId" = u.id
WHERE pr."verificationStatus" = 'PENDING'
ORDER BY pr."createdAt" ASC;
```

**Get order with items**:
```sql
SELECT o.*, oi.*, p.name as product_name
FROM "Order" o
JOIN "OrderItem" oi ON o.id = oi."orderId"
JOIN "Product" p ON oi."productId" = p.id
WHERE o."orderNumber" = 'ORD-123456789';
```

**Count orders by status**:
```sql
SELECT status, COUNT(*) as count
FROM "Order"
GROUP BY status;
```

**Find low stock products**:
```sql
SELECT id, name, stock
FROM "Product"
WHERE stock < 20 AND status = 'ACTIVE'
ORDER BY stock ASC;
```

---

## Performance Optimization

### Indexing Strategy

**Default Indexes** (created by Prisma):
- Primary keys: Fast lookups
- Foreign keys: Fast joins
- Unique constraints: Prevent duplicates

**Additional Recommended Indexes**:

```sql
-- Email lookups in login
CREATE INDEX idx_user_email ON "User"(email);

-- Filter active products for storefront
CREATE INDEX idx_product_status ON "Product"(status);

-- Full-text search (handled by Meilisearch)
CREATE INDEX idx_product_name_desc ON "Product"(name, description);

-- Order lookup by reference
CREATE INDEX idx_order_number ON "Order"("orderNumber");

-- Customer's orders
CREATE INDEX idx_order_customer_date ON "Order"("customerId", "createdAt" DESC);

-- Stock queries
CREATE INDEX idx_product_stock ON "Product"(stock) WHERE status = 'ACTIVE';
```

### Query Optimization

1. **Use pagination**: Limit results with `take` and `skip`
2. **Select specific fields**: Don't fetch unnecessary columns
3. **Use indexes**: Query on indexed fields when possible
4. **Avoid N+1 queries**: Use `include` to fetch relations in one query
5. **Cache frequently accessed data**: Category list, active products

---

## Migrations

### Running Migrations

After schema changes:

```bash
# Create a new migration
npx prisma migrate dev --name description_of_changes

# Apply migrations to production
npx prisma migrate deploy

# Verify schema
npx prisma db validate

# Reset database (development only)
npx prisma migrate reset
```

### Migration History

All migrations are stored in `prisma/migrations/` directory. Each migration is versioned with a timestamp.

---

## Backup & Recovery

### Backup Strategy

1. **Automated backups**: PostgreSQL WAL archiving
2. **Daily backups**: Full database dumps
3. **Point-in-time recovery**: Restore to any point in time

### Backup Commands

```bash
# Full database backup
pg_dump -U user database_name > backup.sql

# Backup with compression
pg_dump -U user -F c database_name > backup.dump

# Restore from backup
pg_restore -U user -d database_name backup.dump
```

---

## Security Considerations

1. **Passwords**: Always hashed with bcrypt, never stored in plain text
2. **Sensitive data**: Email addresses are unique but not indexed for direct access
3. **Access control**: Use database-level user permissions
4. **SSL connections**: Always use SSL for database connections in production
5. **Secrets management**: Store DATABASE_URL in environment variables only

---

## Troubleshooting

### Common Issues

**Issue**: "relation does not exist"
- **Cause**: Migration not applied
- **Solution**: Run `npx prisma migrate deploy`

**Issue**: "violates unique constraint"
- **Cause**: Duplicate email or order number
- **Solution**: Check for existing records before insert

**Issue**: Slow queries
- **Cause**: Missing indexes or N+1 queries
- **Solution**: Add indexes, use `include` for relations

**Issue**: Connection timeout
- **Cause**: Database not accessible
- **Solution**: Verify DATABASE_URL, firewall rules, VPN connection

---

## Related Documentation

- [Prisma Documentation](https://www.prisma.io/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [API Documentation](../API.md)
- [Deployment Guide](../DEPLOYMENT.md)

---

**Last Updated**: January 2024
**Prisma Version**: 7.9.1
**PostgreSQL Version**: 14.0+
