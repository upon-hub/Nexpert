# Changelog

All notable changes to the Nexpert project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.6.0] - 2026-04-15

### Added
- **All-Cloud Deployment Setup**: Vercel (frontend) + Render (backend) + Supabase (DB) — $0/month on free tiers
- **CLAUDE.md**: Project documentation for Claude Code portability on any device
- **Frontend .env.example**: Environment variable template for frontend config
- **Multi-provider AI orchestrator**: Gemini Flash primary with OpenAI/Claude fallback chain and circuit breaker
- **AI config admin panel**: Admin routes and UI for AI provider/model management
- **School report AI parsing service**: Server-side report parsing via Gemini
- **Edu AI orchestrator**: Centralized AI routing with token tracking and cost estimation
- **Language switcher component**: i18n support with English + Te Reo Maori
- **Legal pages**: About, Contact, Terms & Conditions pages
- **Admin panel**: AI configuration and system management UI
- **Cloudflare migration docs**: 6-phase migration plan with architecture comparison (for future use)
- **OAuth setup guide**: Google + Apple sign-in configuration docs
- **Security verification docs**: Comprehensive security audit documentation
- **University dataset**: AU/NZ/US/UK universities canonical data (CSV + JSON)

### Changed
- **Landing page**: Redesigned and streamlined
- **Login form**: Enhanced with OAuth social login buttons
- **Dashboard**: Simplified layout
- **Auth context**: Improved token handling and session management
- **AI services**: All AI calls now proxy through backend only — no client-side API keys
- **Privacy policy**: Updated with comprehensive data handling details
- **Billing dashboard**: UI improvements
- **Database schema**: Added AI usage tracking, chat sessions, SMTP settings, webhook events, email queue tables
- **Rate limiting**: Tiered limits (Free: 5 AI req/day, Premium/Family: 100/day)
- **PayPal config**: Production-ready sandbox/live toggle

### Fixed
- **Security**: Removed GEMINI_API_KEY exposure from frontend Vite bundle
- **Render deployment**: Added health check path for proper service monitoring

### Infrastructure
- render.yaml: Health check, Singapore region, production env vars
- vercel.json: SPA rewrites, Vite framework config
- Supabase: Full PostgreSQL schema with migrations
- Upstash Redis: Cache and rate limiting
- Cloudflare: DNS/CDN/Email routing

---

## [Unreleased]

### Phase 7: School Database UI (In Progress)
- IB Diploma Programme comprehensive guide with interactive calculators
- Cambridge A-Level and UCAS tariff guide
- Curriculum comparison tool (NCEA vs IB vs Cambridge)
- School report upload and AI parsing UI
- School autocomplete for wizard integration
- SystemGuide integration with new curriculum tabs
- NCEA 2027 changes awareness (new achievement standards)

**Backend Services (Complete):**
- schoolData.ts - 50 NZ schools database
- reportParserService.ts - AI-powered parsing
- cambridgeService.ts - UCAS calculations
- curriculumEffortService.ts - effort comparison

### Planned - Phase 8: Advanced Subject Recommendations
- Complete degree/major database for NZ Top 8 and AU Go8
- Subject-level recommendations with opportunity cost analysis
- Paper-level analysis and recommendations
- Curriculum effort comparison system
- Subject planning tools and wizards

---

## [0.5.0] - 2026-01-19

### Added
- **Tahatu NZ Vocational Framework**: Complete NZ-specific career assessment
  - 6 vocational pathways with Māori names (Hanga/Construction, Auaha/Manufacturing, Ahu Whenua/Primary, Ratonga/Services, Hapori/Social, Auahatanga/Creative)
  - 30 assessment questions across interests, skills, values, and work style
  - NZ labor market outlook data (2024-2034) with growth projections
  - NCEA subject recommendations by pathway
  - Career mapping to NZ industries

- **Animated Onboarding System**
  - 8-step animated onboarding flow with confetti completion
  - Interactive guided tour system with spotlights
  - Reusable StepWizard components with React Context
  - CSS animations library (50+ keyframes and utility classes)

- **Enhanced Landing Page**
  - RIASEC & Tahatu assessment showcase
  - Real university rankings display (QS, THE, ARWU)
  - Vocational pathways with growth projections
  - GDPR compliance trust badges
  - Updated feature grid (9 features)

### Changed
- Tahatu assessment now uses new comprehensive framework
- Landing page redesigned to showcase all new features
- Updated documentation to reflect Phase 4-6 completion

### Technical
- Added `styles/animations.css` with comprehensive animation library
- Created `components/onboarding/OnboardingFlow.tsx`
- Created `components/onboarding/GuidedTour.tsx`
- Created `components/ui/StepWizard.tsx`
- Created `data/assessments/tahatu-framework.ts`
- Updated `components/TahatuAssessment.tsx`
- Updated `components/landing/LandingPage.tsx`

---

## [0.4.0] - 2026-01-18

### Added
- **Real University Rankings**: QS 2024, THE 2024, ARWU 2023 for all 16 universities
- **Education Trends**: 10-year projections (2024-2034) for NZ/AU education market
- **Emerging Fields Data**: AI/ML, Sustainability, Digital Health, Cybersecurity, FinTech trends

### Changed
- University data now includes multiple ranking systems
- Enhanced university matching with ranking-based confidence scores

### Technical
- Updated `data/universities.ts` with comprehensive rankings
- Added education trend projections data

---

## [0.3.0] - 2026-01-17

### Added
- **GDPR Compliance (Articles 15-21)**
  - AES-256-GCM encryption for all PII
  - Right to Access, Rectification, Erasure, Portability
  - Granular consent management with version history
  - Data export (JSON) and deletion capabilities
  - Audit logging for compliance

- **PayPal Integration**
  - Alternative payment method alongside Stripe
  - Subscription management via PayPal
  - Webhook handling for payment events

- **Official RIASEC Assessment**
  - 42-question Holland Code assessment
  - 6 personality types (Realistic, Investigative, Artistic, Social, Enterprising, Conventional)
  - Validated scoring with career-degree mapping
  - Consistency and differentiation analysis

- **Privacy Policy Page**
  - Comprehensive GDPR-compliant privacy documentation
  - Cookie policy
  - Data retention information

- **Backend API Structure**
  - Express/Node.js API server
  - PostgreSQL database with Redis caching
  - JWT authentication
  - Stripe subscription management
  - Tiered referral reward system

### Changed
- Updated pricing to yearly subscriptions ($99.99 Premium, $199 Family)
- Enhanced security with AES-256-GCM encryption

### Technical
- Created `api/` directory with full backend structure
- Added GDPR database schema and services
- Created `components/legal/PrivacyPolicy.tsx`
- Updated `data/assessments/riasec-official.ts`
- Added PayPal configuration and routes

---

## [0.2.0] - 2026-01-17

### Added
- Comprehensive README.md with full project documentation
- INFRASTRUCTURE.md with deployment and backend architecture documentation
- Premium user tier structure and feature matrix
- AI chatbot configuration for premium users (Gemini + ChatGPT)
- User settings structure for backend integration
- Subscription tier definitions (Free, Premium, Enterprise)
- Quick Self Test flow for rapid assessment
- Enhanced user flow diagrams in documentation

### Changed
- Updated documentation structure for production readiness
- Reorganized project documentation files
- Enhanced user flow documentation with visual diagrams
- Improved changelog format with migration notes

### Technical
- Defined database schema for PostgreSQL migration
- Created API endpoint structure for future backend
- Documented security configuration and headers
- Added monitoring and logging recommendations
- Structured data models for assessment and university data

---

## [0.1.0] - 2025-01-XX

### Added
- User management system with authentication service
- Registration component with email/password signup
- Profile history and revision tracking system
- RIASEC career interest assessment (Holland Code)
- Tahatū career pathway assessment (NZ-specific)
- Assessment-based AI recommendations
- Profile Manager component for CRUD operations
- Profile Review component for editing profiles
- Profile History component for viewing revisions
- Assessment Wizard component with multi-step flow

### Changed
- Enhanced Smart Wizard with optional assessment step (Step 0)
- Updated App.tsx with new authentication flow
- Improved portal selection with clearer user types
- Enhanced form validation and error handling

### Technical
- Added UserAccount and UserSession types
- Added ProfileRevision type for history tracking
- Added RIASECResults and TahatuResults types
- Added AssessmentProfile type for combined assessments
- Created authService.ts for authentication logic
- Created assessmentService.ts for scoring logic
- Created profileHistoryService.ts for revision tracking
- Created recommendationService.ts for AI recommendations

---

## [0.0.1] - 2024-12-XX

### Added
- Master implementation plan consolidating Phase 2 and Phase 3 enhancements
- Detailed planning documentation in `docs/` folder:
  - `master-implementation-plan.md`: Consolidated master plan
  - `school-database-plan.md`: Phase 2 detailed plan
  - `comprehensive-university-plan.md`: Phase 3 detailed plan
- Updated architecture documentation with planned enhancements
- Updated project status with Phase 2 and Phase 3 roadmap

### Changed
- Architecture documentation now includes planned Phase 2 and Phase 3 features
- Project status documentation updated with new implementation phases

---

## [0.0.0] - 2024-12-XX

### Added
- Initial project setup with React 19, TypeScript, and Vite
- Landing page with hero section and feature grid
- Authentication flow (landing → login → portal select)
- Multi-tenant portal system supporting parent and student portals
- 4-step Smart Wizard survey for student profile creation
  - Step 1: Scholarly Identity (name, age, year level)
  - Step 2: Academic Framework (NCEA/IB/Cambridge selection)
  - Step 3: University Goals (university, degree, major selection)
  - Step 4: Interests & Routine (extracurricular activities)
- AI-powered strategic planning integration with Google Gemini API
  - `gemini-3-pro-preview` for complex strategic plan generation
  - `gemini-3-flash-preview` for real-time counseling chat
- Dashboard with multiple view modes:
  - Roadmap view: University matching and pathway analysis
  - Term view: 4-quarter performance cycles
  - Weekly view: 7-day routine synchronization
  - System view: University repository browser
- University repository with 16 top-tier universities:
  - New Zealand Top 8 universities
  - Australian Group of Eight universities
  - Degree requirements and prerequisites by curriculum
- Mock database with LocalStorage persistence
  - Parent profile management
  - Student profile CRUD operations
  - Multi-tenant data isolation
- Tailwind CSS styling system with custom typography
  - Merriweather serif font for headings
  - Inter sans-serif font for body text
  - Deep Indigo (#00204E) color scheme
  - Profile color differentiation (blue, rose, emerald, amber, indigo, slate)
- Component architecture:
  - `App.tsx`: Main application orchestrator
  - `AIPlanner.tsx`: AI planning orchestrator
  - `Dashboard.tsx`: University matching visualization
  - `SystemGuide.tsx`: University repository explorer
- Service layer:
  - `geminiService.ts`: AI integration with structured prompts
  - `universityData.ts`: Static university repository
  - `mockDb.ts`: LocalStorage-based data persistence
- TypeScript type definitions for all data structures
- Vite build configuration with environment variable support
- Lucide React icon library integration
- Recharts library for data visualization (prepared for future use)

### Technical Details
- React 19.2.3 with functional components and hooks
- TypeScript 5.8.2 with strict type checking
- Vite 6.2.0 for fast development and building
- Tailwind CSS utility-first styling approach
- Google Gemini API integration via `@google/genai` v1.33.0
- JSON schema validation for AI responses
- Responsive design with mobile-first breakpoints
- Micro-interactions and smooth transitions throughout UI

---

## Version Numbering Guide

- **Major (X.0.0)**: Breaking changes, major feature releases
- **Minor (0.X.0)**: New features, backwards compatible
- **Patch (0.0.X)**: Bug fixes, documentation updates

---

## Migration Notes

### Upgrading to 0.2.0
- No breaking changes
- New documentation files added (README.md, INFRASTRUCTURE.md)
- Review INFRASTRUCTURE.md for deployment options
- Review updated user flow documentation

### Upgrading to 0.1.0
- New authentication required - users need to register
- Assessment data structure added to profiles
- Profile history tracking enabled automatically

---

## Change Categories

### Added
New features, components, or functionality added to the project.

### Changed
Changes to existing functionality, APIs, or behavior.

### Deprecated
Features that are still available but will be removed in future versions.

### Removed
Features that have been completely removed from the project.

### Fixed
Bug fixes and error corrections.

### Security
Security-related updates and vulnerability patches.

---

## Contributors

- Development Team
- AI Assistance: Claude Opus 4.5

---

*For detailed implementation plans, see the `/docs` folder.*
