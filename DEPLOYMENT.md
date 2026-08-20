# Production Deployment Guide

This guide covers setting up and deploying the Casi-Check commerce platform to production.

## Table of Contents

1. [Environment Setup](#environment-setup)
2. [Database Migration](#database-migration)
3. [Deployment Platforms](#deployment-platforms)
4. [Security Checklist](#security-checklist)
5. [Monitoring & Logging](#monitoring--logging)
6. [Troubleshooting](#troubleshooting)

## Environment Setup

### Required Environment Variables

Create a `.env.production.local` file with the following variables:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:port/database?schema=public"

# Node Environment
NODE_ENV="production"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NEXT_PUBLIC_CDN_URL="https://cdn.yourdomain.com"

# Admin Credentials
ADMIN_EMAIL="admin@yourdomain.com"
ADMIN_PASSWORD="strong-secure-password-min-12-chars"

# Authentication
AUTH_SECRET="generate-with-openssl-rand-base64-32"

# Cloudflare R2 (File Storage)
R2_ACCESS_KEY_ID="your-r2-access-key"
R2_SECRET_ACCESS_KEY="your-r2-secret-key"
R2_BUCKET="your-bucket-name"
CLOUDFLARE_ACCOUNT_ID="your-account-id"

# Meilisearch (Product Search)
MEILISEARCH_HOST="https://your-meilisearch-instance.com"
MEILISEARCH_KEY="your-meilisearch-api-key"

# Paystack (Payment Processing)
PAYSTACK_SECRET_KEY="your-paystack-secret-key"

# Resend (Email Notifications)
RESEND_API_KEY="your-resend-api-key"
NOTIFICATION_EMAIL="noreply@yourdomain.com"
```

### Generate Secure Auth Secret

```bash
openssl rand -base64 32
```

## Database Migration

### 1. Create PostgreSQL Database

**Using Neon (Recommended)**:
- Sign up at [neon.tech](https://neon.tech)
- Create a new project
- Copy the connection string to `DATABASE_URL`

**Using Self-Hosted PostgreSQL**:
```bash
createdb casi_check
psql casi_check -c "CREATE EXTENSION IF NOT EXISTS hstore;"
```

### 2. Run Migrations

```bash
# Install dependencies
npm install

# Push Prisma schema to database
npx prisma migrate deploy

# Seed initial data (optional)
npx ts-node prisma/seed.ts
```

### 3. Verify Database Connection

```bash
npx prisma db validate
```

## Deployment Platforms

### Option 1: Vercel (Recommended for Next.js)

**Advantages**: Zero-config Next.js deployment, edge functions, automatic builds

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Deploy
vercel deploy --prod

# 3. Set environment variables
# - Go to dashboard.vercel.com
# - Select your project → Settings → Environment Variables
# - Add all variables from .env.production.local

# 4. Set build command (if different)
# - Dashboard → Settings → Build & Development Settings
# - Build Command: npm run build

# 5. Configure domain
# - Dashboard → Domains → Add Custom Domain
```

**Production checklist**:
- ✅ All environment variables set
- ✅ Database migrations completed
- ✅ Edge function timeouts configured
- ✅ Firewall rules for API routes

### Option 2: Railway

**Advantages**: Simple deployment, good PostgreSQL integration, affordable

```bash
# 1. Install Railway CLI
npm i -g @railway/cli

# 2. Login
railway login

# 3. Create project
railway init

# 4. Link database
railway add --plugin postgres

# 5. Set environment variables
railway variables

# 6. Deploy
railway up
```

### Option 3: Render

**Advantages**: Free tier available, automatic deployments from GitHub

**Steps**:
1. Push code to GitHub
2. Go to [render.com](https://render.com)
3. Create New → Web Service
4. Connect GitHub repository
5. Configure:
   - **Environment**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
6. Add environment variables in Settings
7. Deploy

### Option 4: AWS (ECS/EC2)

**Docker setup** (if using Docker):

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]
```

Deploy with ECS/Fargate or EC2 with environment variables.

## External Services Setup

### Cloudflare R2 Setup

1. Sign up at [cloudflare.com](https://cloudflare.com)
2. Create R2 bucket:
   - Dashboard → R2 → Create Bucket
   - Name: `casi-check-storage`
3. Create API token:
   - Settings → API Tokens → Create Token
   - Permissions: R2 (read, write, list)
4. Configure domain:
   - R2 → Custom Domain
   - Add CNAME to your domain

### Meilisearch Setup

**Cloud Option**:
- Use Meilisearch Cloud: [cloud.meilisearch.com](https://cloud.meilisearch.com)

**Self-Hosted Option**:
```bash
# Using Docker
docker run -it --rm \
  -p 7700:7700 \
  -e MEILI_MASTER_KEY='your-master-key' \
  getmeili/meilisearch:latest
```

### Paystack Setup

1. Sign up at [paystack.com](https://paystack.com)
2. Complete KYC verification
3. Get Secret Key from Settings → API Keys & Webhooks
4. Set Webhook URL: `https://yourdomain.com/api/payments/callback`

### Resend Setup

1. Sign up at [resend.com](https://resend.com)
2. Verify domain (DKIM, SPF, DMARC records)
3. Get API key from Settings → API Keys
4. Test with `curl -s -X POST https://api.resend.com/emails -H 'Authorization: Bearer YOUR_API_KEY'`

## Security Checklist

- [ ] Database credentials rotated and stored in vault
- [ ] API keys stored securely (never in code)
- [ ] HTTPS enforced (redirect HTTP → HTTPS)
- [ ] CORS configured for your domain only
- [ ] Admin panel protected with strong password
- [ ] Rate limiting enabled on `/api/*` routes
- [ ] Input validation on all endpoints
- [ ] CSP headers configured
- [ ] Database backups automated
- [ ] Logs monitored for suspicious activity
- [ ] Secrets rotation schedule established
- [ ] SSL/TLS certificate valid and renewed

### Security Headers

Add to `next.config.js`:

```javascript
async headers() {
  return [
    {
      source: '/:path*',
      headers: [
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff',
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY',
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block',
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin',
        },
      ],
    },
  ];
}
```

## Monitoring & Logging

### Error Tracking

Set up error tracking with:
- Sentry: [sentry.io](https://sentry.io)
- Axiom: [axiom.co](https://axiom.co)
- LogRocket: [logrocket.com](https://logrocket.com)

### Application Monitoring

```bash
npm install @axiom/axiom-js
```

Configure in app:
```typescript
// src/lib/monitoring.ts
import { Axiom } from '@axiom/axiom-js';

const axiom = new Axiom({
  token: process.env.AXIOM_TOKEN,
  orgId: process.env.AXIOM_ORG_ID,
});

export async function logEvent(name: string, data: any) {
  await axiom.logEvent({
    message: name,
    data,
  });
}
```

### Database Monitoring

- PostgreSQL: Enable `log_statement = 'all'` for query logging
- Query performance: Use `EXPLAIN ANALYZE` for slow queries
- Connection pooling: Monitor with `SELECT count(*) FROM pg_stat_activity`

## Database Backups

### Automated Backups

**Neon** (built-in):
- Automatic daily backups for 7 days
- Point-in-time restore available
- No configuration needed

**Self-Hosted**:
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="/backups/casi-check_$DATE.sql"

pg_dump $DATABASE_URL > $BACKUP_FILE
gzip $BACKUP_FILE

# Upload to S3
aws s3 cp "${BACKUP_FILE}.gz" s3://backups/casi-check/
```

## Deployment Checklist

Before deploying to production:

- [ ] Environment variables configured
- [ ] Database migrations tested locally
- [ ] Build process tested (`npm run build`)
- [ ] All tests passing (`npm test`)
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] Secrets not in code or git history
- [ ] CDN configured for static assets
- [ ] Error tracking integrated
- [ ] Monitoring dashboards set up
- [ ] Backup schedule verified
- [ ] DNS records updated
- [ ] SSL certificate installed
- [ ] Staging environment tested
- [ ] Rollback plan documented

## Troubleshooting

### Build Fails with "Missing API key"

Ensure all required environment variables are set:
```bash
npx vercel env ls
```

### Database Connection Error

```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Check connection string format
postgresql://user:password@host:port/database
```

### Slow Queries

Identify and optimize:
```sql
SELECT query, calls, mean_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
```

### Email Not Sending

- Verify `RESEND_API_KEY` is set
- Check Resend dashboard for bounce reasons
- Verify domain verification (DKIM, SPF, DMARC)
- Check application logs for errors

### Uploads to R2 Failing

```bash
# Verify credentials
aws s3 ls s3://your-bucket-name --endpoint-url https://your-account-id.r2.cloudflarestorage.com
```

## Performance Optimization

### Image Optimization

- Use `next/image` for automatic optimization
- Configure Cloudflare Image Resizing
- Set cache headers: `Cache-Control: public, max-age=31536000`

### Database Optimization

- Index frequently queried columns
- Use `select` to fetch only needed fields
- Implement pagination for large result sets

### API Caching

Add caching headers to API routes:
```typescript
export async function GET() {
  return new Response(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600',
    },
  });
}
```

## Support

For issues or questions:
- Check logs in deployment platform dashboard
- Review error tracking service (Sentry/Axiom)
- Check GitHub issues: [github.com/nearly-working/casi-check/issues](https://github.com/nearly-working/casi-check/issues)
