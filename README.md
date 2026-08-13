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

## Environment variables
Set these in Vercel:
- `DATABASE_URL` for the Neon connection string
- `NEXT_PUBLIC_CDN_URL` for your Cloudflare-backed asset base URL (optional)

## Local development

```bash
npm install
npm run dev
```
