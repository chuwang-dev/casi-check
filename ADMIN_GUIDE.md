# Admin User Guide - Casi-Check Commerce Platform

## Getting Started

### Logging In

1. Navigate to `https://yourdomain.com/admin/login`
2. Enter your admin email and password
3. Click "Login"
4. You'll be redirected to the admin dashboard

**Note**: Admin sessions expire after 12 hours. You'll need to log in again for security.

---

## Dashboard Navigation

After logging in, you'll see the admin navigation menu with these main sections:

- **Overview**: Dashboard statistics and key metrics
- **Products**: Manage product inventory
- **Categories**: Organize products into categories
- **Orders**: Track and manage customer orders
- **Verifications**: Review and verify alumni registrations
- **Logout**: Sign out from the admin panel

---

## Products Management

### Viewing Products

1. Click **Products** in the navigation menu
2. See all products with:
   - Product image
   - Name
   - Price
   - Stock quantity
   - Status (Active/Inactive)
   - Action buttons

### Creating a New Product

1. Click **Products** → **New Product** button
2. Fill in product details:

   | Field | Required | Details |
   |-------|----------|---------|
   | Name | ✓ | Product name (2-100 characters) |
   | Description | ✓ | Detailed product description (10-1000 chars) |
   | Price | ✓ | Selling price in Naira (₦) |
   | Stock | ✓ | Available quantity (0-1,000,000 units) |
   | Category | ✓ | Select from available categories |
   | Image | Optional | Upload product image (JPEG/PNG) |
   | Status | Optional | Active (default) or Inactive |

3. Click **Create Product**
4. Product will appear in search results immediately

**Pricing Tips**:
- Enter prices in whole Naira amounts
- Examples: 5,000 for ₦5,000; 25,500 for ₦25,500
- Prices are displayed to customers with ₦ symbol

### Editing Products

1. Click **Products**
2. Click on the product you want to edit
3. Update any field
4. Click **Update Product**
5. Changes take effect immediately

**What Customers See**: Changes appear on the storefront within seconds. If you make a product inactive, it won't appear in search or category views.

### Deleting Products

1. Click **Products**
2. Find the product to delete
3. Click the **Delete** button
4. Confirm deletion (this cannot be undone)

**Note**: Deleting a product removes it from view but order history is preserved.

### Product Status

- **Active**: Product appears in storefront search, categories, and checkout
- **Inactive**: Product is hidden from customers but orders are preserved
- **Discontinued**: Use "Inactive" status; delete only if created by mistake

---

## Categories Management

### Viewing Categories

1. Click **Categories** in navigation
2. See all product categories with:
   - Category name
   - Description
   - Product count
   - Category image
   - Action buttons

### Creating a New Category

1. Click **Categories** → **New Category**
2. Fill in category details:

   | Field | Required | Details |
   |-------|----------|---------|
   | Name | ✓ | Category name (2-50 characters) |
   | Description | Optional | Category description (up to 500 chars) |
   | Image | Optional | Upload category image (JPEG/PNG) |

3. Click **Create Category**

**Best Practices**:
- Use clear, concise category names
- Organize by product type (e.g., "Electronics", "Clothing", "Books")
- Add high-quality category images for better storefront appearance
- Keep descriptions brief (1-2 sentences)

### Editing Categories

1. Click **Categories**
2. Click on the category you want to edit
3. Update details
4. Click **Update Category**

**Impact**: Changes appear on the storefront immediately. Renaming a category doesn't affect product associations.

### Deleting Categories

1. Click **Categories**
2. Find the category
3. Click **Delete**
4. Confirm

**Warning**: Only delete empty categories. Move products to another category first if needed.

### Organizing Products by Category

Products are assigned to categories during creation or editing. To move a product:

1. Go to **Products**
2. Click the product
3. Change the **Category** dropdown
4. Click **Update Product**

---

## Orders Management

### Viewing Orders

1. Click **Orders** in navigation
2. See all orders with status overview:

   | Status | Count | Meaning |
   |--------|-------|---------|
   | PENDING | - | Awaiting payment |
   | PAID | - | Payment confirmed |
   | PROCESSING | - | Being prepared for shipment |
   | SHIPPED | - | In transit to customer |
   | DELIVERED | - | Received by customer |
   | CANCELLED | - | Order cancelled |

3. Scroll down to see order table with:
   - Order Reference (e.g., ORD-1693521600000-abc12345)
   - Customer Name
   - Number of Items
   - Order Total (₦)
   - Current Status
   - Action Buttons

### Order Details

Click on any order to view:
- Customer name, email, phone
- Order reference number
- All items purchased with quantities and prices
- Subtotal, shipping fee, total
- Order date and timestamps
- Current status

### Managing Order Status

Orders progress through a workflow. Use inline status buttons to advance:

**Workflow**: PENDING → PAID → PROCESSING → SHIPPED → DELIVERED

1. Click **Orders**
2. Find the order in the table
3. Click the appropriate status button to advance:
   - **Mark as PAID**: After confirming payment (for manual overrides)
   - **Mark as PROCESSING**: When order is being packed
   - **Mark as SHIPPED**: When order leaves warehouse
   - **Mark as DELIVERED**: When customer confirms receipt

**Automated Status Updates**:
- Status automatically changes to **PAID** after successful payment
- You can override/correct status if needed
- Each status change sends an automated email to the customer

### Customer Communication

**Email Notifications** are sent automatically on:
- Order confirmation (immediately after checkout)
- Status changes (PAID, PROCESSING, SHIPPED, DELIVERED)

Emails include:
- Order summary with all items
- Current status and next steps
- Link to order tracking page

**Customer Tracking**: Customers can track orders at `yourdomain.com/orders/[reference]`

### Cancelling Orders

If an order needs to be cancelled:

1. Go to **Orders**
2. Click on the order
3. Select **CANCELLED** status
4. Customer receives cancellation notification

**Note**: Cancelled orders retain full history for records.

---

## Verifications Dashboard

### Understanding Verifications

Alumni register with educational credentials. The Verifications dashboard lets you:
- Review registration applications
- Verify educational credentials
- Approve or reject registrations
- Manage alumni user accounts

### Viewing Pending Verifications

1. Click **Verifications** in navigation
2. Filter by status:
   - **PENDING**: New registrations awaiting review
   - **VERIFIED**: Approved alumni
   - **REJECTED**: Rejected applications

### Verifying Alumni Registration

1. Click **Verifications**
2. Click on a PENDING registration to view details:
   - Full name
   - Email address
   - Graduation year
   - Degree
   - Major/Field of study
   - Registration date

3. Click **Approve** to verify their account
   - Alumni can now log in and make purchases
   - They'll receive confirmation email

4. Click **Reject** if credentials don't match
   - Alumni will be notified to update their info
   - They can resubmit with correct details

---

## Dashboard Statistics

The **Overview** page shows key metrics:

- **Total Orders**: All orders in the system
- **Order Status Breakdown**: Visual counts by status
- **Recent Orders**: Latest orders (links to manage them)
- **Total Products**: All products in catalog
- **Low Stock Alerts**: Products with limited inventory
- **Active Categories**: Number of product categories

---

## Inventory Management

### Monitoring Stock Levels

1. Go to **Products**
2. Check "Stock" column for quantity
3. **Best Practice**: Reorder when stock drops below 20 units

### Updating Stock

After receiving new inventory:

1. Go to **Products**
2. Click the product to edit
3. Update the **Stock** field
4. Click **Update Product**

**Example**: If you have 50 units and receive 100 more:
- Current Stock: 50
- New Stock: 150

---

## File Management

### Product Images

- **Format**: JPEG or PNG
- **Size**: Recommended 500x500px or larger
- **Upload**: Optional when creating/editing products
- **Storage**: Stored on Cloudflare R2 CDN
- **Delivery**: Automatically optimized and cached globally

### Category Images

- **Format**: JPEG or PNG
- **Size**: Recommended 800x400px
- **Upload**: Optional
- **Purpose**: Displayed on category browsing pages

---

## Troubleshooting

### Problem: Can't Log In

**Solution**:
1. Verify admin email and password are correct
2. Ensure CAPS LOCK is off
3. Check that your account has admin role
4. Contact your system administrator if issue persists

### Problem: Product Changes Not Appearing

**Solution**:
1. Changes take effect within seconds
2. Refresh your browser (Ctrl+R or Cmd+R)
3. Clear browser cache if needed
4. Check product status is "Active"

### Problem: Order Status Not Updating

**Solution**:
1. Ensure you clicked the correct status button
2. Verify admin session hasn't expired (log out and log in)
3. Check order reference is correct
4. Ensure customer email is valid for notifications

### Problem: Images Not Uploading

**Solution**:
1. Ensure file is JPEG or PNG format
2. Check file size (should be < 10MB)
3. Verify internet connection
4. Try uploading again

---

## Security Best Practices

1. **Strong Password**: Use 12+ characters with mix of upper/lowercase, numbers, special chars
2. **Change Password Regularly**: Update password every 3 months
3. **Logout When Done**: Always click logout to end your session
4. **Secure Connection**: Only access admin panel from secure (HTTPS) connections
5. **Don't Share Credentials**: Admin accounts are personal; never share login info
6. **Monitor Activity**: Regularly check order management to catch suspicious patterns

---

## Performance Tips

### Loading Products Faster

1. Use the search box to filter products by name
2. Filter by category when looking for specific items
3. Pagination loads 20 products at a time

### Managing Many Orders

1. Filter by status (PENDING, SHIPPED, etc.)
2. Sort by date to find recent orders
3. Use order reference if you know the order number

### Bulk Actions (Coming Soon)

Upcoming features will include:
- Bulk status updates for multiple orders
- Bulk price adjustments for products
- Inventory batch uploads from CSV

---

## Advanced Features

### Order Tracking URLs

Customer order tracking page format:
```
https://yourdomain.com/orders/[ORDER_REFERENCE]
```

Example:
```
https://yourdomain.com/orders/ORD-1693521600000-abc12345
```

Share this URL with customers to let them track their order.

### Product Search

Customers can find products via:
- Full-text search (product names and descriptions)
- Category filtering
- Direct product URLs

The search index updates automatically when you create or modify products.

---

## Support & Documentation

**For Help**:
- Admin Guide: This document
- API Documentation: [API.md](../API.md)
- Deployment Guide: [DEPLOYMENT.md](../DEPLOYMENT.md)

**Contact Support**:
- Email: support@casi-check.com
- GitHub Issues: [github.com/nearly-working/casi-check/issues](https://github.com/nearly-working/casi-check/issues)

---

## Session Management

### Session Duration

- Admin sessions last **12 hours**
- Session is stored in a secure HTTP-only cookie
- Automatic logout after 12 hours of inactivity

### Logging Out

1. Click **Logout** button in the top-right corner
2. You'll be redirected to the login page
3. Session cookie is immediately invalidated

### Multiple Admin Accounts

- Each admin gets their own account
- Credentials should never be shared
- Separate accounts provide audit trail of who made changes

---

## Frequently Asked Questions

**Q: How do I add products in bulk?**
A: Currently, products must be added individually. Bulk import via CSV is planned for a future release.

**Q: Can I undo a deletion?**
A: No. Deleting a product permanently removes it. Always verify before deleting.

**Q: How are customer payments secured?**
A: Payments are processed through Paystack, a PCI-DSS compliant payment provider. Casi-Check never stores credit card information.

**Q: Can customers see the admin panel?**
A: No. The admin panel is password-protected and only accessible to admin users.

**Q: How do I give admin access to a new team member?**
A: Contact your system administrator to create a new admin account.

**Q: What happens if I change a product price?**
A: The new price applies to all future orders. Previous orders retain their original price.

**Q: Can I export order data?**
A: Order data is visible in the Orders dashboard. Export feature is coming in a future update.

---

**Last Updated**: January 2024
**Platform**: Casi-Check Commerce System
**Version**: 1.0
