<div align="center">

# Nexpert

### Future-Ready Learning Platform

**Discover Your Specific Knowledge, Build Your Competitive Edge - Whether Through University or Alternative Paths**

*支持传统大学路径和新兴技能路径的双路径平台 / Dual-Path Platform Supporting Traditional University and Emerging Skills Paths*

[![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6.2.0-646CFF?logo=vite)](https://vitejs.dev)
[![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini-4285F4?logo=google)](https://ai.google.dev)

</div>

---

## Overview

Nexpert is a future-ready learning platform designed to help students discover their Specific Knowledge and build competitive advantages. Whether you choose the traditional university path or emerging skills path, Nexpert provides the tools and guidance you need to succeed.

**双路径支持 / Dual-Path Support:**
- **传统路径 (Traditional Path)**: 大学入学规划、学术成绩优化、奖学金机会
- **新兴路径 (Emerging Path)**: 特定知识发现、AI迭代能力、项目作品集、知识扩展
- **混合路径 (Hybrid Path)**: 结合大学和技能的最佳路径
- **探索模式 (Exploring Mode)**: 不确定时的探索和发现

### Core Value Proposition

- **Path Flexibility**: Choose traditional university path, emerging skills path, hybrid, or explore options
- **Specific Knowledge Discovery**: Find your unique interests that create competitive moats (regardless of path)
- **AI Iteration Mastery**: Develop the most critical skill for the next 5 years
- **Multi-Tenant Architecture**: Secure parent portals for managing multiple children, or independent scholar portals for self-managed students
- **AI-Powered Planning**: Context-aware counselor using Google Gemini API for nuanced guidance
- **Curriculum Calibration**: Automatic conversion between NCEA Rank Scores, IB Points, ATAR, and UCAS Tariffs
- **University Matching** (Traditional Path): Confidence scores based on rank-calibrated data from verified university repositories
- **Skills & Projects** (Emerging Path): Portfolio building, apprenticeship matching, knowledge scaling tools

---

## Features

### User Management
- **Parent Portal**: Manage multiple student profiles under one account
- **Individual Scholar Portal**: Self-managed workspace for independent students
- **Secure Authentication**: JWT-based authentication with password reset functionality
- **Profile History**: Track changes and revisions to student profiles
- **GDPR Compliance**: Full data privacy controls, export, and deletion rights

### Assessment System
- **RIASEC Assessment**: Official Holland Code career assessment (42 questions, 6 personality types)
  - Realistic, Investigative, Artistic, Social, Enterprising, Conventional
  - Validated scoring with career-degree mapping
  - Consistency and differentiation analysis
- **Tahatu Framework**: Comprehensive NZ vocational pathway assessment
  - 6 career pathways aligned with NZ industry sectors
  - 30+ assessment questions across interests, skills, values, and work style
  - Real NZ labor market outlook data (2024-2034)
  - NCEA subject recommendations by pathway
- **AI Recommendations**: Personalized university and major suggestions based on assessment results

### Payment Integration
- **Stripe**: Credit/debit card payments with subscription management
- **PayPal**: Alternative payment option for worldwide accessibility
- **Referral System**: Tiered rewards (Starter, Advocate, Champion, Ambassador)
- **Price display**: All user-facing prices use `utils/currency.ts` `formatPrice()` so amounts show with a leading `$` (e.g. $9, $9.99). Use this helper for any new pricing UI.

### Academic Planning
- **Smart Wizard**: 4-step survey for comprehensive profile creation
- **Strategic Plan Generation**: AI-powered 2-year academic roadmaps
- **Term Planning**: Quarterly academic and extracurricular focus areas
- **Weekly Scheduling**: 7-day routine synchronization

### University Database
- **Top 100 Universities**: Global coverage across NZ, AU, UK, and US institutions
- **Degree Requirements**: Complete NCEA, IB, and Cambridge entry requirements
- **Major Exploration**: Career pathways and specializations
- **Multiple Rankings**: QS 2024, THE 2024, ARWU 2023 rankings
- **Education Trends**: 10-year projections (2024-2034) for emerging fields

### Animated User Experience
- **Onboarding Flow**: 8-step animated guided setup
- **Guided Tours**: Interactive feature discovery with spotlights
- **Step Wizards**: Reusable animated multi-step components
- **Progress Indicators**: Visual feedback with smooth transitions

---

## Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React 19.2.3, TypeScript 5.8.2 |
| **Backend** | Node.js, Express.js |
| **Database** | PostgreSQL with Redis caching |
| **Build Tool** | Vite 6.2.0 |
| **Styling** | Tailwind-style inline CSS |
| **AI Engine** | Google Gemini API (gemini-3-pro-preview, gemini-3-flash-preview) |
| **Payments** | Stripe, PayPal |
| **Email** | Resend (transactional emails) |
| **Security** | AES-256-GCM encryption, JWT auth |
| **Icons** | Lucide React |
| **Charts** | Recharts |

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Google Gemini API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/nexpert.git
   cd nexpert
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**

   Create or edit `.env.local`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

### Testing login and use in dev

To test login and full app flow locally you need both the **API** and the **frontend** running, plus a **database**.

1. **Backend (API)**  
   - From repo root: `cd api`  
   - Copy env: `cp .env.example .env` (or create `api/.env`)  
   - Set at least: `DATABASE_URL`, `JWT_SECRET`. Optional for login: `REDIS_URL`, `RESEND_API_KEY` (emails are no-op in dev if unset).  
   - Create DB and run migrations:
     ```bash
     # Create DB (e.g. PostgreSQL): createdb nexpert_db
     npm run db:migrate
     npm run db:seed
     ```
   - Start API: `npm run dev` → API at **http://localhost:3001**

2. **Frontend**  
   - From repo root: `npm install` then `npm run dev`  
   - Ensure the app can reach the API. Default: `VITE_API_URL` is `http://localhost:3001/api` (see `vite.config.ts`). Create `.env.local` and set `VITE_API_URL=http://localhost:3001/api` if you use a different port.

3. **Test login**  
   - Open **http://localhost:3000**  
   - **Seeded test user** (after `npm run db:seed` in `api/`):
     - Email: `admin@nexpert.co.nz`  
     - Password: `TestPassword123`  
   - Or **register** a new account from the UI (no real email needed if `RESEND_API_KEY` is unset).

4. **After login**  
   - Use the app as normal (dashboard, profiles, assessments, etc.).  
   - Auth: JWT is stored in `localStorage` as `auth_token` and sent as `Authorization: Bearer <token>`; the API also sets an httpOnly cookie.  
   - If the API is on another host/port, keep `VITE_API_URL` and the API’s `FRONTEND_URL` (and CORS) consistent to avoid cookie/auth issues.

### Fix "ECONNREFUSED" on port 5432 (database not running)

If `npm run db:migrate` or `npm run db:seed` fails with `ECONNREFUSED` on port 5432, PostgreSQL is not running or not installed.

**Option A – PostgreSQL on your machine (Windows)**  
1. Install [PostgreSQL for Windows](https://www.postgresql.org/download/windows/) (or Chocolatey: `choco install postgresql`).  
2. Start the service (Services → postgresql-x64 → Start), or `pg_ctl -D "C:\Program Files\PostgreSQL\16\data" start`.  
3. Create DB and user (psql or pgAdmin): `CREATE USER nexpert WITH PASSWORD 'nexpert_password';` then `CREATE DATABASE nexpert_db OWNER nexpert;`  
4. In `api/.env`: `DATABASE_URL=postgresql://nexpert:nexpert_password@localhost:5432/nexpert_db`  
5. From `api/`: `npm run db:migrate` then `npm run db:seed`.

**Option B – Use Supabase (no local Postgres)**  
1. Create a free project at [supabase.com](https://supabase.com).  
2. Project Settings → Database → copy Connection string (URI), replace password, add `?sslmode=require` at the end.  
3. In `api/.env` set `DATABASE_URL` to that URI.  
4. From `api/`: `npm run db:migrate` then `npm run db:seed`.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Project Structure

```
nexpert/
├── api/                        # Backend API Server
│   ├── src/
│   │   ├── config/             # Database, Stripe, PayPal config
│   │   ├── routes/             # API endpoints
│   │   │   ├── auth.ts         # Authentication routes
│   │   │   ├── users.ts        # User management
│   │   │   ├── subscriptions.ts # Stripe subscriptions
│   │   │   ├── paypal.ts       # PayPal payments
│   │   │   ├── referrals.ts    # Referral system
│   │   │   ├── coupons.ts      # Coupon management
│   │   │   ├── profiles.ts     # Student profiles
│   │   │   └── gdpr.ts         # GDPR compliance endpoints
│   │   ├── services/           # Business logic
│   │   │   ├── emailService.ts # Transactional emails
│   │   │   └── gdprService.ts  # GDPR data handling
│   │   ├── middleware/         # Express middleware
│   │   └── db/                 # Database schemas
│   └── package.json
├── components/                 # React UI Components
│   ├── auth/                   # Authentication components
│   │   ├── LoginForm.tsx
│   │   ├── SignupWizard.tsx
│   │   ├── ForgotPassword.tsx
│   │   └── AuthLayout.tsx
│   ├── billing/                # Payment components
│   │   ├── PricingPage.tsx
│   │   ├── BillingDashboard.tsx
│   │   └── CheckoutCallback.tsx
│   ├── dashboard/              # Dashboard views
│   │   ├── ParentDashboard.tsx
│   │   └── IndividualDashboard.tsx
│   ├── landing/                # Marketing pages
│   │   ├── LandingPage.tsx
│   │   └── AssessmentTeaser.tsx
│   ├── legal/                  # Legal pages
│   │   └── PrivacyPolicy.tsx
│   ├── onboarding/             # Onboarding flow
│   │   ├── OnboardingFlow.tsx
│   │   └── GuidedTour.tsx
│   ├── referral/               # Referral system
│   │   ├── ReferralDashboard.tsx
│   │   └── ReferralLanding.tsx
│   ├── ui/                     # Reusable UI components
│   │   └── StepWizard.tsx
│   ├── AIPlanner.tsx           # AI planning orchestrator
│   ├── Dashboard.tsx           # University matching
│   ├── RIASECAssessment.tsx    # Holland Code assessment
│   └── TahatuAssessment.tsx    # NZ career assessment
├── data/                       # Static data
│   ├── assessments/
│   │   ├── riasec-official.ts  # Holland Code framework
│   │   └── tahatu-framework.ts # NZ vocational pathways
│   └── universities.ts         # NZ8 + Go8 data with rankings
├── services/                   # Frontend services
│   ├── apiClient.ts            # Backend API client
│   ├── geminiService.ts        # Google Gemini integration
│   └── authService.ts          # Auth utilities
├── utils/                      # Shared utilities
│   └── currency.ts             # formatPrice() — use for all user-facing prices (displays $ prefix)
├── styles/                     # CSS styles
│   └── animations.css          # Animation keyframes
├── context/                    # React context
│   └── AuthContext.tsx         # Auth state management
├── App.tsx                     # Main application
├── types.ts                    # TypeScript definitions
└── README.md                   # This file
```

---

## User Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│   Landing   │────▶│    Login    │────▶│  Portal Select  │
│    Page     │     │   / Signup  │     │ Parent/Student  │
└─────────────┘     └─────────────┘     └─────────────────┘
                                                 │
                    ┌────────────────────────────┴────────────────────────────┐
                    ▼                                                         ▼
           ┌────────────────┐                                        ┌────────────────┐
           │  Parent Portal │                                        │ Student Portal │
           │ Multi-Student  │                                        │  Self-Managed  │
           └────────────────┘                                        └────────────────┘
                    │                                                         │
                    └────────────────────────┬────────────────────────────────┘
                                             ▼
                                   ┌──────────────────┐
                                   │ Profile Manager  │
                                   │  Create / Edit   │
                                   └──────────────────┘
                                             │
                    ┌────────────────────────┴────────────────────────┐
                    ▼                                                 ▼
           ┌────────────────┐                                ┌────────────────┐
           │   Assessment   │                                │  Smart Wizard  │
           │ RIASEC/Tahatū  │──────────────────────────────▶│   4 Steps      │
           └────────────────┘                                └────────────────┘
                                                                      │
                                                                      ▼
                                                            ┌──────────────────┐
                                                            │    Dashboard     │
                                                            │ AI Strategic Plan│
                                                            └──────────────────┘
```

---

## Smart Wizard Steps

| Step | Name | Purpose |
|------|------|---------|
| 0 | Assessment (Optional) | RIASEC and Tahatū career assessments |
| 1 | Scholarly Identity | Name, age, current school year |
| 2 | Academic Framework | Curriculum selection (NCEA/IB/Cambridge) |
| 3 | University Goals | Target university, degree, major |
| 4 | Interests & Routine | Passions, extracurriculars, activities |

---

## Curriculum Support

### NCEA (New Zealand)
- Rank Score calculations (max 320)
- UE Literacy/Numeracy requirements
- Achievement Standard tracking
- Level 1-3 progression

### IB Diploma
- 45-point scale
- HL/SL subject balance
- Theory of Knowledge (TOK)
- Extended Essay (EE)
- CAS requirements

### Cambridge (CIE)
- UCAS tariff calculations
- A-Level and AS-Level grading
- Subject combinations
- University recognition

---

## API Integration

### Google Gemini AI

The platform uses two Gemini models:

| Model | Purpose | Use Case |
|-------|---------|----------|
| `gemini-3-pro-preview` | Strategic planning | Comprehensive 2-year academic roadmaps |
| `gemini-3-flash-preview` | Real-time chat | Interactive counselor conversations |

---

## Environment Variables

### Frontend
| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_GEMINI_API_KEY` | Google Gemini API key | Yes |
| `VITE_API_URL` | Backend API URL | Yes |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID for Sign-In | Optional |
| `VITE_APPLE_CLIENT_ID` | Apple Service ID for Sign-In | Optional |
| `VITE_APPLE_REDIRECT_URI` | Apple OAuth redirect URI (must match Apple config) | Optional |
| `VITE_STRIPE_PUBLIC_KEY` | Stripe publishable key | Yes |
| `VITE_PAYPAL_CLIENT_ID` | PayPal client ID | Optional |

### Backend (api/.env)
| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `REDIS_URL` | Redis connection string | Yes |
| `JWT_SECRET` | Secret for JWT tokens | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | Yes |
| `PAYPAL_CLIENT_ID` | PayPal client ID | Optional |
| `PAYPAL_CLIENT_SECRET` | PayPal client secret | Optional |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (token verification audience) | Optional |
| `APPLE_CLIENT_ID` | Apple Service ID (token verification audience) | Optional |
| `RESEND_API_KEY` | Resend email API key | Yes |
| `ENCRYPTION_KEY` | 64-char hex key for AES-256 | Yes |
| `GEMINI_API_KEY` | Google Gemini API key | Yes |

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

---

## Supported Universities

### New Zealand Top 8
1. University of Auckland
2. University of Otago
3. Victoria University of Wellington
4. University of Canterbury
5. Massey University
6. University of Waikato
7. Auckland University of Technology (AUT)
8. Lincoln University

### Australian Group of Eight
1. University of Melbourne
2. Australian National University (ANU)
3. University of Sydney
4. University of Queensland
5. UNSW Sydney
6. Monash University
7. University of Western Australia (UWA)
8. University of Adelaide

---

## Premium Features

### AI Chatbot (Premium)
Premium users have access to:
- Real-time AI counselor chat
- Personalized strategic advice
- Subject combination analysis
- University application guidance

### Account Types
| Type | Features |
|------|----------|
| **Free** | Basic profile, manual planning, university browser |
| **Premium** | AI chatbot, strategic plans, assessment recommendations |
| **Parent** | Multi-child management, family dashboard |

---

## Development Roadmap

### Phase 1: Core Platform (Completed)
- User management system with JWT authentication
- Multi-step registration wizard
- Profile revision tracking
- Parent and individual dashboards

### Phase 2: Assessment Integration (Completed)
- RIASEC/Holland Code assessment (42 questions, validated scoring)
- Tahatu NZ vocational pathway assessment (30+ questions)
- Career-degree mapping with NZ labor market data
- NCEA subject recommendations by career pathway

### Phase 3: Business Features (Completed)
- Stripe payment integration with subscriptions
- PayPal payment integration
- Tiered referral reward system
- Coupon management

### Phase 4: Compliance & Security (Completed)
- GDPR compliance (Articles 15-21)
- PII encryption with AES-256-GCM
- Consent management and audit logging
- Data export and deletion capabilities
- Comprehensive privacy policy

### Phase 5: Data Enhancement (Completed)
- Real university rankings (QS 2024, THE 2024, ARWU 2023)
- NZ8 and Go8 detailed program requirements
- 10-year education trend projections (2024-2034)
- Emerging fields and career outlook data

### Phase 6: UI/UX Enhancement (Completed)
- Animated onboarding flow
- Guided tour system for feature discovery
- Step wizard components with transitions
- Progress indicators and feedback animations

### Phase 7: School Database (Planned)
- Top 50 NZ Schools database
- AI-powered school report parsing
- Cambridge and IB detailed guides
- Curriculum comparison tools

### Phase 8: Advanced Recommendations (Planned)
- Complete degree/major database
- Subject-level recommendations
- Opportunity cost analysis
- Paper-level planning

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## Documentation

- [**Cloudflare Migration — Start Here**](./docs/CLOUDFLARE-MIGRATION-START-HERE.md) – Active migration plan (P0 → P6) for the Cloudflare-first full-cloud stack
- [**Accounts & Secrets Checklist**](./docs/ACCOUNTS.md) – Every external account and env var needed before starting P0
- [**Cloudflare architecture comparison**](./docs/cloudflare-architecture-comparison.md) – Current vs Full Cloudflare vs Hybrid (Cloudflare + Supabase)
- [Architecture Documentation](./architecture.md)
- [Infrastructure Guide](./INFRASTRUCTURE.md)
- [Changelog](./CHANGELOG.md)
- [Implementation Plans](./docs/)

---

## License

Proprietary - All Rights Reserved

---

## Support

For issues and feature requests, please use the GitHub Issues page.

---

<div align="center">

**Built with precision for elite academic planning**

</div>
