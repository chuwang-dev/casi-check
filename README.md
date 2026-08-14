# Casi-Check

Casi-Check is a premium auto parts dealer and repair website built with Next.js, Prisma, and designed for a modern deployment stack.

## Backend profile

The site is designed around a low-cost, production-ready backend stack that balances free-tier access, fast API performance, and operational simplicity.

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

## Theme
- Navy blue, cream, and white
- Clean, premium layout for auto parts, repair services, and dealer operations

## Recommended deployment stack
- Host the app on Vercel
- Use Neon for the PostgreSQL database
- Use Cloudflare CDN for image and static asset delivery
- Use Namecheap or Whogohost for the domain name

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
