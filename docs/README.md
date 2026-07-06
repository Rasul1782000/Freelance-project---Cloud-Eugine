# Expert Consultation Marketplace

A two-sided marketplace connecting Seekers with verified Experts for 1-to-1 consultations.

## Tech Stack

- **Frontend:** React Native (Expo), TypeScript, Zustand, React Navigation
- **Backend:** Node.js, Express, TypeScript, Prisma ORM
- **Database:** SQLite (MVP) / PostgreSQL (Production)
- **Payments:** Stripe Connect Express
- **Auth:** JWT with bcrypt, OAuth (Google, Apple)

## Core Features

- User registration & social login
- Expert verification & onboarding
- Search & discovery with filters
- Text/Audio Q&A & Video call consultations
- Stripe escrow payment system
- Scheduling & availability management
- Ratings & reviews
- Expert earnings dashboard
- Admin panel

## Quick Start

```bash
npm run setup    # Install deps, migrate DB, seed data
npm run dev      # Start both backend and frontend
```

See [docs/SETUP.md](docs/SETUP.md) for detailed instructions.
