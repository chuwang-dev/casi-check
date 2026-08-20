# Casi-Check

Casi-Check Commerce Platform
A production-ready e-commerce platform for managing product catalogs, processing orders, and handling payments. Built with Next.js 16.3.0, Prisma 7.9.1, PostgreSQL, and modern cloud services.

## Backend profile

## Features

- ✅ **Product Catalog Management**: Create, edit, and organize products with categories
- ✅ **Inventory Management**: Real-time stock tracking with low-stock alerts
- ✅ **Secure Checkout**: Integrated Paystack payment processing with validation
- ✅ **Order Tracking**: Customer-facing order status tracking with email notifications
- ✅ **Admin Dashboard**: Comprehensive admin interface for managing products, categories, orders, and verifications
- ✅ **Alumni Verification**: Educational credential verification for registered users
- ✅ **Full-Text Search**: Product search via Meilisearch with filtering
- ✅ **File Storage**: Product/category images stored on Cloudflare R2 CDN
- ✅ **Email Notifications**: Automated order confirmations and status updates via Resend
- ✅ **API Rate Limiting**: Per-endpoint rate limits to prevent abuse
- ✅ **Input Validation**: Zod schemas for all API endpoints
- ✅ **Security Headers**: CORS, CSP, and other security hardening

## Technology Stack

### Frontend & Backend
- **Next.js 16.3.0** (Turbopack): Full-stack React framework with server components
- **TypeScript**: Type-safe development with full IDE support
- **Tailwind CSS**: Utility-first styling framework

### Database
- **PostgreSQL**: Reliable relational database
- **Prisma 7.9.1**: Type-safe ORM with auto-generated types
- **Neon or Railway**: Managed PostgreSQL hosting

### External Services
- **Paystack**: Payment processing (Nigeria-focused)
- **Cloudflare R2**: S3-compatible object storage for images
- **Meilisearch**: Full-text search engine
- **Resend**: Transactional email service
- **Vercel/Railway/Render**: Application deployment

## Quick Start

### Prerequisites
- Node.js 20.0+ and npm 10.0+
- PostgreSQL database (local or cloud)

### Installation

```bash
# Clone repository
git clone https://github.com/nearly-working/casi-check.git
cd casi-check

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your database URL and API keys

# Run database migrations
npx prisma migrate deploy

# Seed initial data (optional)
npx ts-node prisma/seed.ts

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`.

### Admin Access

- Navigate to `http://localhost:3000/admin/login`
- Use credentials from ADMIN_EMAIL and ADMIN_PASSWORD environment variables
- Create products, manage categories, and track orders

## Backend Stack

The platform is designed around a production-ready backend stack balancing cost, performance, and operational simplicity:

- Database & API: PostgreSQL on Supabase or Railway
  - Free tier allowance: 500 MB DB, unlimited API requests
- Admin UI: Refine.dev + React
  - Free tier allowance: 100% Free & Open Source
- Search Engine: Meilisearch (Self-hosted)
  - Free tier allowance: Free / Open Source
- Media Assets: Cloudflare R2
  - Free tier allowance: 10 GB storage, $0 bandwidth fees
- Transactional Email: Resend
  - Free tier allowance: 3,000 free emails / month
- Payments: Paystack / Stripe APIs
  - Free tier allowance: $0 setup, transaction-based


## Recommended Deployment Stack

- **Application**: Vercel (Next.js native, edge functions, automatic scaling)
- **Database**: Neon (PostgreSQL, branching, autoscaling)
- **CDN**: Cloudflare (R2 for storage, image optimization)
- **Domain**: Namecheap or Whogohost
- **Monitoring**: Sentry (error tracking) + Axiom (logging)

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete setup instructions.

## Documentation

### Core Documentation
- **[API.md](./API.md)** - Complete API endpoint reference with examples
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Deployment guides for Vercel, Railway, Render, and AWS
- **[ADMIN_GUIDE.md](./ADMIN_GUIDE.md)** - Admin user guide and dashboard documentation
- **[DATABASE.md](./DATABASE.md)** - Database schema, relationships, and query patterns

### Quick Reference
- **API Rate Limits**: 10-100 requests/minute per endpoint
- **Admin Session Duration**: 12 hours
- **Supported Payment Gateway**: Paystack
- **Search Engine**: Meilisearch
- **File Storage**: Cloudflare R2 (CDN-backed)

## Project Structure

```
├── src/
│   ├── app/                 # Next.js app router
│   │   ├── actions.ts       # Server actions for forms
│   │   ├── admin/           # Protected admin routes
│   │   ├── api/             # API endpoints
│   │   ├── checkout/        # Customer checkout flow
│   │   ├── orders/          # Customer order tracking
│   │   ├── products/        # Storefront
│   │   └── register/        # Alumni registration
│   ├── lib/                 # Utility functions
│   │   ├── auth.ts          # Admin session management
│   │   ├── checkout.ts      # Cart validation
│   │   ├── db.ts            # Prisma client
│   │   ├── email.ts         # Email service
│   │   ├── email-templates.tsx # React Email templates
│   │   ├── middleware.ts    # Rate limiting & security
│   │   ├── payments.ts      # Paystack integration
│   │   ├── search.ts        # Meilisearch integration
│   │   ├── storage.ts       # R2 file uploads
│   │   └── validation.ts    # Zod schemas
├── prisma/
│   ├── schema.prisma        # Data models
│   ├── seed.ts              # Database seeding
│   └── migrations/          # Database migrations
├── public/                  # Static assets
├── .env.example             # Environment variables template
├── API.md                   # API documentation
├── ADMIN_GUIDE.md           # Admin user guide
├── DATABASE.md              # Database schema docs
├── DEPLOYMENT.md            # Deployment instructions
└── README.md                # This file
```

## Core Business Data Model

The backend should support the primary commerce domain for Casi-Check:

- `Category`: product classification (engine, brake, suspension, etc.)
- `Product`: item metadata, pricing, stock, SKU, and media
- `Customer`: buyer contact information
- `Order`: checkout summary and order lifecycle state
- `OrderItem`: line-item details for each purchased product
- `User` + `Profile`: alumni/admin verification flows

This gives the app a clean path to inventory management, order processing, search, and admin operations without overengineering the MVP.

## Environment variables
Set these in Vercel or your deployment environment:
- `DATABASE_URL` for PostgreSQL
- `NEXT_PUBLIC_CDN_URL` for your Cloudflare-backed asset base URL
- `AUTH_SECRET` for signed admin sessions
- `ADMIN_EMAIL` for the default admin account
- `ADMIN_PASSWORD` for the default admin login
- `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` for media upload storage
- `RESEND_API_KEY` for transactional emails
- `PAYSTACK_SECRET_KEY` or `STRIPE_SECRET_KEY` for payments

## Deployment recommendation
 - Host the app on Vercel
 - Use Supabase or Railway for PostgreSQL
 - Use Cloudflare R2 for media delivery and asset storage
 - Use Meilisearch for product search
 - Use Resend for email notifications
 - Use Paystack or Stripe for checkout and payments

## Local development

```bash
npm install
npm run dev
```
## Core business data model

The backend should support the primary commerce domain for Casi-Check:

- `Category`: product classification (engine, brake, suspension, etc.)
- `Product`: item metadata, pricing, stock, SKU, and media
- `Customer`: buyer contact information
- `Order`: checkout summary and order lifecycle state
- `OrderItem`: line-item details for each purchased product
- `User` + `Profile`: alumni/admin verification flows

This gives the app a clean path to inventory management, order processing, search, and admin operations without overengineering the MVP.

## Environment variables
Set these in Vercel or your deployment environment:
- `DATABASE_URL` for PostgreSQL
- `NEXT_PUBLIC_CDN_URL` for your Cloudflare-backed asset base URL
- `AUTH_SECRET` for signed admin sessions
- `ADMIN_EMAIL` for the default admin account
- `ADMIN_PASSWORD` for the default admin login
- `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` for media upload storage
- `RESEND_API_KEY` for transactional emails
- `PAYSTACK_SECRET_KEY` or `STRIPE_SECRET_KEY` for payments

## Deployment recommendation
- Host the app on Vercel
- Use Supabase or Railway for PostgreSQL
- Use Cloudflare R2 for media delivery and asset storage
- Use Meilisearch for product search
- Use Resend for email notifications
- Use Paystack or Stripe for checkout and payments

## Local development

```bash
npm install
npm run dev
```
