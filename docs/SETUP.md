# Expert Consultation Marketplace - Setup Guide

## Prerequisites

- Node.js >= 18
- npm >= 9
- Stripe account (for payments)

## Quick Start

### 1. Install Dependencies

```bash
# From the project root
npm run install:all
```

### 2. Configure Environment

```bash
# Copy the example env file
cp backend/.env.example backend/.env

# Edit backend/.env with your values:
# - JWT_SECRET: Generate a random string
# - STRIPE_SECRET_KEY: Your Stripe secret key
# - STRIPE_WEBHOOK_SECRET: Your webhook signing secret
# - SMTP_*: Your email provider credentials
```

### 3. Setup Database

```bash
# Run migrations to create the SQLite database
npm run db:migrate

# Seed the database with initial data (admin user, categories, commission)
npm run db:seed
```

### 4. Start Development

```bash
# Run both backend and frontend
npm run dev

# Or separately:
npm run dev:backend   # Backend on http://localhost:3000
npm run dev:frontend  # Expo on http://localhost:8081
```

## Test Accounts

After seeding (`npm run db:seed`), the following accounts are available:

| Role   | Email                       | Password    | Access Code | Description |
|--------|-----------------------------|-------------|-------------|-------------|
| Admin  | admin@expertmarketplace.com | admin123    | —           | Full platform admin access |
| Seeker | seeker@demo.com             | seeker123   | —           | Browse experts & book consultations |
| Buyer  | buyer@demo.com              | buyer123    | BUYER2024   | Purchase expert services, access deals |
| Expert | expert@demo.com             | expert123   | —           | Offer services & manage clients |

### Registration Rules

- **SEEEKER**: Anyone can register as a seeker to browse experts and book consultations.
- **BUYER**: Register with an access code to purchase expert services.
- **EXPERT**: After registering, apply via the expert application flow to get verified.
- **ADMIN**: Seeded only; not available via public registration.

## Project Structure

```
├── backend/           # Node.js + Express + Prisma API
│   ├── prisma/        # Database schema and migrations
│   ├── src/
│   │   ├── config/    # Configuration (env, prisma, stripe)
│   │   ├── middleware/ # Auth, rate limiting, uploads
│   │   ├── modules/   # Feature modules (auth, users, experts, etc.)
│   │   └── shared/    # Shared utilities (errors, validators, email)
│   └── uploads/       # Uploaded files directory
├── frontend/          # React Native (Expo) app
│   ├── src/
│   │   ├── screens/   # App screens (auth, seeker, expert, admin)
│   │   ├── navigation/ # Navigation configuration
│   │   ├── components/ # Reusable UI components
│   │   ├── services/   # API client and endpoints
│   │   ├── store/      # Zustand state management
│   │   ├── types/      # TypeScript type definitions
│   │   └── utils/      # Helpers and theme
│   └── App.tsx        # Entry point
└── docs/
```

## API Overview

| Category | Base Path | Description |
|----------|-----------|-------------|
| Auth     | `/api/auth/*` | Register, login, OAuth, password reset |
| Users    | `/api/users/*` | Profile management |
| Experts  | `/api/experts/*` | Search, apply, availability, feed |
| Consultations | `/api/consultations/*` | Booking flow |
| Payments | `/api/payments/*` | Stripe integration |
| Reviews  | `/api/reviews/*` | Ratings and reviews |
| Admin    | `/api/admin/*` | Verification, analytics |

### Key Endpoints

```bash
# Auth
POST /api/auth/register    { email, password, name, role }
POST /api/auth/login       { email, password }
POST /api/auth/forgot-password { email }

# Experts
GET  /api/experts/search?q=&category=&minRating=&sortBy=
POST /api/experts/apply    (multipart form with files)
GET  /api/experts/:id
GET  /api/experts/:id/availability/slots?date=&timezone=
GET  /api/experts/me/availability
GET  /api/experts/me/earnings
GET  /api/experts/me/dashboard

# Consultations
POST /api/consultations    { expertId, type, scheduledAt?, message? }
PUT  /api/consultations/:id/accept
PUT  /api/consultations/:id/complete

# Payments
POST /api/payments/create-payment-intent { consultationId }
POST /api/payments/stripe-webhook        (webhook endpoint)

# Admin
GET  /api/admin/experts/pending
POST /api/admin/experts/:id/verify       { status: "APPROVED" | "REJECTED", reason? }
GET  /api/admin/analytics
```

## Stripe Setup

1. Create a Stripe account at https://stripe.com
2. Enable Stripe Connect (Express type) in the dashboard
3. Get your API keys from the Stripe dashboard
4. Add them to `backend/.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
5. For local webhook testing, use the Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:3000/api/payments/stripe-webhook
   ```

## Notes

- The MVP uses SQLite for simplicity. For production, switch to PostgreSQL.
- File uploads are stored locally in `backend/uploads/`. For production, use S3/Cloudinary.
- Email sending is simulated in development mode. Configure SMTP for production.
