# Nexpert Deployment Guide

This guide covers deploying Nexpert on a self-hosted VPS with the complete business features (subscriptions, referrals, GDPR compliance, etc.).

## What's New in This Version

- **GDPR Compliance**: Full PII encryption, consent management, data export/deletion
- **PayPal Integration**: Alternative payment method alongside Stripe
- **RIASEC Assessment**: Official Holland Code career assessment framework
- **Tahatu Framework**: NZ-specific vocational pathway assessment with labor market data
- **University Rankings**: Real QS 2024, THE 2024, ARWU 2023 rankings for NZ8 and Go8
- **Education Trends**: 10-year projections for NZ/AU education market (2024-2034)
- **Animated Onboarding**: Step-by-step guided flows with smooth animations
- **Privacy Policy**: Comprehensive GDPR-compliant privacy documentation

## Prerequisites

- A VPS running Ubuntu 22.04 LTS (Hetzner CX21 recommended, ~$5/month)
- A domain name (nexpert.co.nz) pointing to your VPS IP
- Stripe account with API keys
- PayPal Developer account (optional, for PayPal payments)
- Resend account for transactional emails

## Quick Start

1. **Provision VPS**
   - Hetzner CX21: 2 vCPU, 4GB RAM, 40GB SSD (~$5/month)
   - DigitalOcean/Vultr/Linode: Similar specs (~$12/month)

2. **Run Setup Script**
   ```bash
   # SSH into your server
   ssh root@your-server-ip

   # Download and run setup script
   curl -sSL https://raw.githubusercontent.com/your-repo/nexpert/main/deploy/setup-vps.sh | bash
   ```

3. **Clone Repository**
   ```bash
   cd /var/www/nexpert
   git clone https://github.com/your-username/nexpert.git .
   ```

4. **Configure Environment**
   ```bash
   cp api/.env.example api/.env
   nano api/.env
   ```

   Required environment variables:
   ```env
   NODE_ENV=production
   PORT=3001
   API_URL=https://nexpert.co.nz/api
   FRONTEND_URL=https://nexpert.co.nz

   DATABASE_URL=postgresql://nexpert:YOUR_PASSWORD@localhost:5432/nexpert_db
   REDIS_URL=redis://localhost:6379

   JWT_SECRET=your-super-secret-key-change-this

   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_PREMIUM_PRICE_ID=price_...        # Premium yearly
   STRIPE_PREMIUM_MONTHLY_PRICE_ID=price_... # Premium monthly
   STRIPE_FAMILY_PRICE_ID=price_...         # Family yearly
   STRIPE_FAMILY_MONTHLY_PRICE_ID=price_... # Family monthly

   RESEND_API_KEY=re_...
   FROM_EMAIL=noreply@nexpert.co.nz

   # OAuth (Google / Apple Sign-In)
   GOOGLE_CLIENT_ID=your_google_oauth_client_id
   APPLE_CLIENT_ID=your_apple_service_id

   GEMINI_API_KEY=...
   # Optional: GEMINI_STRATEGIC_MODEL, GEMINI_CHAT_MODEL (default: gemini-2.0-flash)

   # GDPR & Security (32-byte hex key for AES-256)
   ENCRYPTION_KEY=your-64-character-hex-encryption-key
   DATA_RETENTION_DAYS=730

   # PayPal (optional)
   PAYPAL_CLIENT_ID=your_paypal_client_id
   PAYPAL_CLIENT_SECRET=your_paypal_client_secret
   PAYPAL_WEBHOOK_ID=your_webhook_id
   PAYPAL_PREMIUM_PLAN_ID=P-premium_plan_id
   PAYPAL_FAMILY_PLAN_ID=P-family_plan_id
   ```

5. **Build & Deploy**
   ```bash
   # Install dependencies
   npm install
   cd api && npm install && cd ..

   # Build frontend
   npm run build

   # Build API
   cd api && npm run build && cd ..

   # Run database migrations
   cd api && npm run db:migrate && cd ..

   # Seed initial data (optional)
   cd api && npm run db:seed && cd ..

   # Start API with PM2
   pm2 start deploy/ecosystem.config.js --env production
   pm2 save
   pm2 startup
   ```

6. **Setup SSL**
   ```bash
   sudo certbot --nginx -d nexpert.co.nz -d www.nexpert.co.nz
   ```

7. **Configure Stripe Products**

   In your Stripe Dashboard:

   a. Create Products:
   - "Nexpert Premium Yearly" - $99.99/year
   - "Nexpert Family Yearly" - $199.00/year

   b. Create Prices for each product (yearly billing)

   c. Copy the Price IDs to your `.env` file:
   - `STRIPE_PREMIUM_PRICE_ID=price_...`
   - `STRIPE_FAMILY_PRICE_ID=price_...`

   d. Set up Webhook:
   - Endpoint URL: `https://nexpert.co.nz/api/subscriptions/webhook`
   - Events to listen for:
     - `checkout.session.completed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
   - Copy the Webhook Signing Secret to `STRIPE_WEBHOOK_SECRET`

8. **Configure PayPal (Optional)**

   In your PayPal Developer Dashboard (https://developer.paypal.com):

   a. Create an App:
   - Go to "My Apps & Credentials"
   - Create a new app for both Sandbox and Live environments
   - Copy the Client ID and Secret

   b. Create Subscription Plans:
   - Go to "Subscriptions" > "Plans"
   - Create plans for Premium and Family tiers
   - Copy the Plan IDs to your `.env` file:
     - `PAYPAL_PREMIUM_PLAN_ID=P-...`
     - `PAYPAL_FAMILY_PLAN_ID=P-...`

   c. Set up Webhook:
   - Endpoint URL: `https://nexpert.co.nz/api/paypal/webhook`
   - Events to listen for:
     - `BILLING.SUBSCRIPTION.CREATED`
     - `BILLING.SUBSCRIPTION.ACTIVATED`
     - `BILLING.SUBSCRIPTION.CANCELLED`
     - `BILLING.SUBSCRIPTION.EXPIRED`
     - `PAYMENT.SALE.COMPLETED`
     - `PAYMENT.SALE.REFUNDED`
   - Copy the Webhook ID to `PAYPAL_WEBHOOK_ID`

   d. Add to `.env`:
   ```env
   PAYPAL_CLIENT_ID=your_client_id
   PAYPAL_CLIENT_SECRET=your_client_secret
   PAYPAL_WEBHOOK_ID=your_webhook_id
   PAYPAL_PREMIUM_PLAN_ID=P-premium_plan_id
   PAYPAL_FAMILY_PLAN_ID=P-family_plan_id
   ```

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         VPS SERVER                              │
│                    (Ubuntu 22.04 LTS)                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │   Nginx     │  │   Node.js   │  │   PostgreSQL            │ │
│  │   Reverse   │  │   Backend   │  │   Database              │ │
│  │   Proxy     │  │   API       │  │                         │ │
│  │   :80/:443  │  │   :3001     │  │   :5432                 │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │   PM2       │  │   Redis     │  │   Certbot (SSL)         │ │
│  │   Process   │  │   Cache     │  │   Let's Encrypt         │ │
│  │   Manager   │  │   :6379     │  │                         │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Monthly Costs

| Service | Cost |
|---------|------|
| VPS (Hetzner CX21) | ~$5/month |
| Domain | ~$1/month (yearly) |
| Hetzner Backups | ~$1.20/month |
| Email (Resend free tier) | $0 |
| **Total Fixed** | **~$7/month** |
| Stripe fees | 2.9% + $0.30 per transaction |

## Scaling Path

| Users | VPS Recommendation | Monthly Cost |
|-------|-------------------|--------------|
| 0-500 | CX21 (2 vCPU, 4GB) | $5 |
| 500-2000 | CX31 (4 vCPU, 8GB) | $10 |
| 2000-5000 | CX41 (8 vCPU, 16GB) | $20 |
| 5000+ | Add second server | $40+ |

## Backups

Automated daily backups are configured via the `deploy/backup.sh` script:

```bash
# Add to crontab
crontab -e

# Add this line for daily 2 AM backups:
0 2 * * * /var/www/nexpert/deploy/backup.sh >> /var/log/nexpert-backup.log 2>&1
```

## Monitoring

- **PM2 Monitoring**: `pm2 monit`
- **Nginx Logs**: `/var/log/nginx/access.log`, `/var/log/nginx/error.log`
- **API Logs**: `/var/log/nexpert/api-*.log`
- **UptimeRobot**: Set up free monitoring at https://uptimerobot.com

## Troubleshooting

### API not starting
```bash
pm2 logs nexpert-api
# Check for errors in the logs
```

### Database connection issues
```bash
sudo -u postgres psql -c "\\l"  # List databases
sudo systemctl status postgresql
```

### Redis issues
```bash
redis-cli ping  # Should return PONG
sudo systemctl status redis-server
```

### SSL renewal
```bash
sudo certbot renew --dry-run  # Test renewal
```

## Security Checklist

- [ ] Changed default PostgreSQL password
- [ ] Strong JWT_SECRET set
- [ ] Generated secure ENCRYPTION_KEY (64 hex characters)
- [ ] UFW firewall enabled
- [ ] SSH key authentication (disable password auth)
- [ ] Stripe webhook secret configured
- [ ] PayPal webhook secret configured (if using PayPal)
- [ ] Regular security updates scheduled
- [ ] GDPR compliance verified

## GDPR Compliance Configuration

Nexpert includes GDPR-oriented features (consent, export, deletion, optional PII encryption). **Verify in production**: set `PII_ENCRYPTION_KEY` (required for encryption); ensure retention and consent flows match your policy.

### PII Encryption
When `PII_ENCRYPTION_KEY` is set (required in production for encryption), supported PII can be encrypted at rest using AES-256-GCM:
- Student names and contact details
- Assessment results
- Academic records

Generate a secure encryption key:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Data Subject Rights
The platform supports:
- **Right to Access** (Article 15): Users can view all their data
- **Right to Rectification** (Article 16): Users can update their data
- **Right to Erasure** (Article 17): Users can request complete data deletion
- **Right to Portability** (Article 20): Users can export their data in JSON format

### Consent Management
- Granular consent tracking for different processing purposes
- Consent version history maintained
- Easy consent withdrawal

### Database Tables for GDPR
Run the GDPR migration to create required tables:
```bash
psql -U nexpert -d nexpert_db -f api/src/db/gdpr-schema.sql
```

### GDPR API Endpoints
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/gdpr/consents` | GET/POST | Manage user consents |
| `/api/gdpr/export` | POST | Request data export |
| `/api/gdpr/delete` | POST | Request data deletion |
| `/api/gdpr/privacy-settings` | GET/PUT | Privacy preferences |

### Data Retention
Configure retention period in days (default: 730 days = 2 years):
```env
DATA_RETENTION_DAYS=730
```

Automated cleanup job runs daily to remove data past retention period.

## Updates & Maintenance

```bash
# Pull latest changes
cd /var/www/nexpert
git pull

# Rebuild and restart
npm run build
cd api && npm run build && cd ..
pm2 reload nexpert-api

# Run any new migrations
cd api && npm run db:migrate
```
