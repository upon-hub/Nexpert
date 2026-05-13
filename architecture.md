# Nexpert Architecture Documentation

## System Overview

Nexpert is a high-performance academic SaaS platform designed to architect individualized student journeys. It bridges the gap between high school curriculum choices (NCEA, IB, Cambridge) and global university aspirations (NZ Top 8, AU Group of Eight, and beyond).

The platform follows a **"Premium SaaS"** design philosophy, providing data-driven roadmaps that calibrate subject selection against specific university entrance requirements (Rank Scores, ATAR, and UCAS tariffs).

### Core Value Proposition
- **Multi-Tenant Architecture**: Secure parent portals for managing multiple children, or independent scholar portals for self-managed students
- **AI-Powered Planning**: Context-aware counselor using Google Gemini API for nuanced academic advice
- **Curriculum Calibration**: Automatic conversion between NCEA Rank Scores, IB Points, ATAR, and UCAS Tariffs
- **University Matching**: Confidence scores based on rank-calibrated data from verified university repositories

---

## Tech Stack

### Frontend Framework
- **React 19.2.3**: Latest React with ES Modules support
- **TypeScript 5.8.2**: Type-safe development with strict type checking
- **Vite 6.2.0**: Fast build tool with HMR (Hot Module Replacement)

### Styling
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Custom Typography**: 
  - Merriweather (Serif) for authority and academic elegance
  - Inter (Sans) for modern data clarity
- **Color System**: Deep Indigo (#00204E) primary, with vibrant accents (Blue, Rose, Emerald) for profile differentiation

### AI & Intelligence
- **Google Gemini API** (`@google/genai` v1.33.0):
  - `gemini-3-pro-preview`: Complex reasoning for strategic plan generation
  - `gemini-3-flash-preview`: Real-time counseling and chat interactions
- **Structured Output**: JSON schema validation for type-safe AI responses

### UI Components & Icons
- **Lucide React** (v0.561.0): Modern icon library
- **Recharts** (v3.5.1): Data visualization for performance metrics

### Data Layer
- **LocalStorage**: Mock database implementation for client-side persistence
- **Static University Repository**: Pre-loaded database of 16 top-tier universities (NZ & AU)
- **PostgreSQL**: Production database with Redis caching (via backend API)

### Backend Stack
- **Node.js + Express**: Backend API server
- **PostgreSQL**: Relational database for user data
- **Redis**: Session and cache storage
- **JWT**: Authentication tokens

### Payment Integration
- **Stripe**: Credit/debit card subscriptions
- **PayPal**: Alternative payment method

### Security & Compliance
- **AES-256-GCM**: PII encryption at rest
- **GDPR Compliance**: Articles 15-21 implementation
- **Bcrypt**: Password hashing

### Development Tools
- **@vitejs/plugin-react**: React plugin for Vite
- **@types/node**: Node.js type definitions
- **PM2**: Process management (production)

---

## Architecture Patterns

### Single Page Application (SPA)
Nexpert is built as a single-page application with client-side routing managed through React state. All navigation and view switching happens without full page reloads, providing a seamless user experience.

### Multi-Tenant Data Silos
The system implements strict data separation between:
- **Parent Portals**: Multi-child management with `parentId` as the isolation key
- **Student Portals**: Independent scholar workspaces with `standalone_user` identifier
- **Data Isolation**: Students are filtered by `parentId` to ensure privacy boundaries

### Component-Based UI Architecture
React functional components with hooks-based state management:
- **Container Components**: `App.tsx` manages global state and routing
- **Presentation Components**: `Dashboard.tsx`, `SystemGuide.tsx` render UI based on props
- **Smart Components**: `AIPlanner.tsx` orchestrates data fetching and AI integration

### Service Layer Pattern
Separation of concerns with dedicated service modules:
- **AI Service**: `services/geminiService.ts` - Handles all Gemini API interactions
- **Data Service**: `services/mockDb.ts` - Abstracts LocalStorage operations
- **Repository Service**: `services/universityData.ts` - Static university data source

---

## Component Hierarchy

```
App.tsx (Root Container)
├── Landing Page (authState === 'landing')
│   └── LandingPage.tsx (Marketing + Features)
├── Authentication
│   ├── LoginForm.tsx
│   ├── SignupWizard.tsx
│   └── ForgotPassword.tsx
├── Onboarding Flow
│   ├── OnboardingFlow.tsx (8-step animated wizard)
│   └── GuidedTour.tsx (Interactive spotlights)
├── Portal Selector (authState === 'portal-select')
├── Dashboards
│   ├── ParentDashboard.tsx (Multi-child view)
│   └── IndividualDashboard.tsx (Single student)
├── Student Profile Manager
│   └── Smart Wizard Modal (4-step survey)
├── Active Dashboard (authState === 'active' && activeStudentId)
│   ├── Sidebar Navigation
│   └── AIPlanner Component
│       ├── Dashboard View (roadmap)
│       ├── Term View (term)
│       ├── Weekly Routine View (weekly)
│       └── System Guide View (system)
├── Assessments
│   ├── RIASECAssessment.tsx (Holland Code)
│   └── TahatuAssessment.tsx (NZ Vocational)
├── Guides
│   ├── IBGuide.tsx (IB scoring system)
│   ├── CambridgeGuide.tsx (UCAS tariff)
│   └── CurriculumComparison.tsx (side-by-side)
├── School
│   ├── SchoolReportUpload.tsx (AI parsing UI)
│   └── SchoolAutocomplete.tsx (wizard enhancement)
├── Billing
│   ├── PricingPage.tsx
│   ├── BillingDashboard.tsx
│   └── CheckoutCallback.tsx
├── Referrals
│   ├── ReferralDashboard.tsx
│   └── ReferralLanding.tsx
└── Legal
    └── PrivacyPolicy.tsx
```

### Component Responsibilities

#### `App.tsx`
- **Purpose**: Main application orchestrator
- **Responsibilities**:
  - Authentication state management (`landing`, `login`, `portal-select`, `active`)
  - Portal type selection (parent vs student)
  - Student profile CRUD operations
  - Smart Wizard flow (4-step survey)
  - Global navigation and routing

#### `AIPlanner.tsx`
- **Purpose**: AI-powered planning orchestrator
- **Responsibilities**:
  - Fetches strategic plan from Gemini API when student profile changes
  - Manages chat interface with AI counselor
  - Routes to appropriate view component based on `activeView` prop
  - Handles loading states and error handling

#### `Dashboard.tsx`
- **Purpose**: University matching and pathway visualization
- **Responsibilities**:
  - Displays university goals with confidence scores
  - Shows pathway analysis (pros/cons, suitability scores)
  - Renders strategic alignment metrics
  - Interactive university selection and pathway comparison

#### `SystemGuide.tsx`
- **Purpose**: University repository explorer
- **Responsibilities**:
  - Browse NZ and AU universities
  - Search and filter university database
  - Display degree requirements and prerequisites
  - Qualification system comparison (NCEA, IB, Cambridge)

---

## Data Flow

### User Journey Flow

```
1. Landing Page
   ↓ (Click "Get Started")
2. Login Page
   ↓ (Authenticate)
3. Portal Selector
   ↓ (Choose Parent/Student)
4. Student Profile Selection/Creation
   ↓ (Complete Smart Wizard)
5. Active Dashboard
   ↓ (AI generates strategic plan)
6. View Strategic Roadmap
```

### Data Flow: Strategic Plan Generation

```
User Input (Smart Wizard)
  ↓
StudentProfile Object Created
  ↓
AIPlanner Component Mounts
  ↓
useEffect Triggers
  ↓
generateStrategicPlan(student)
  ↓
geminiService.ts
  ├── Constructs prompt with:
  │   ├── Student profile data
  │   ├── University database grounding
  │   └── Curriculum-specific logic
  ├── Calls Gemini 3 Pro API
  ├── Validates JSON schema response
  └── Returns AIResponse object
  ↓
AIPlanner State Updated
  ↓
Dashboard Component Renders
  └── Displays university goals, pathways, term plans
```

### Data Flow: Chat Interaction

```
User Types Message
  ↓
handleSendMessage()
  ↓
chatWithCounselor(history, message)
  ↓
geminiService.ts
  ├── Creates chat session (Gemini 3 Flash)
  ├── Sends message with conversation history
  └── Returns AI response text
  ↓
Chat History Updated
  ↓
UI Re-renders with new message
```

---

## State Management

### React Hooks Pattern
The application uses React's built-in state management with hooks:

- **useState**: Local component state
- **useEffect**: Side effects and data fetching
- **State Lifting**: Shared state managed in `App.tsx` and passed as props

### State Structure

#### App.tsx State
```typescript
- authState: 'landing' | 'login' | 'portal-select' | 'active'
- portalType: 'parent' | 'student' | null
- activeParentId: string | null
- activeStudentId: string | null
- currentView: 'roadmap' | 'term' | 'weekly' | 'system'
- wizardStep: 1 | 2 | 3 | 4
- editForm: { name, age, yearLevel, curriculum, interests, degree, major, targetUni }
```

#### AIPlanner.tsx State
```typescript
- plan: AIResponse | null
- loading: boolean
- chatInput: string
- chatHistory: Array<{role: 'user' | 'model', text: string}>
- chatLoading: boolean
- termViewYear: number
```

### Data Persistence
- **LocalStorage**: Student and parent profiles persisted in browser storage
- **Keys**: 
  - `sfp_parents`: ParentProfile[]
  - `sfp_students`: StudentProfile[]
- **Initialization**: Mock data loaded if LocalStorage is empty

---

## Service Layer

### `services/geminiService.ts`

#### `generateStrategicPlan(profile: StudentProfile): Promise<AIResponse>`
- **Model**: `gemini-3-pro-preview`
- **Purpose**: Generate comprehensive 2-year strategic roadmap
- **Input**: Student profile with curriculum, targets, interests
- **Output**: Structured JSON with university goals, pathways, term plans, weekly schedules
- **Features**:
  - Curriculum-specific prompt engineering (NCEA/IB/Cambridge)
  - University database grounding for accurate requirements
  - JSON schema validation for type safety
  - Error handling with fallback response

#### `chatWithCounselor(history, message): Promise<string>`
- **Model**: `gemini-3-flash-preview`
- **Purpose**: Real-time conversational counseling
- **Input**: Conversation history and user message
- **Output**: AI response text
- **Features**:
  - Context-aware responses based on student profile
  - Fast response times for interactive chat

### `services/universityData.ts`

#### Static University Repository
- **Structure**: Array of `University` objects
- **Content**: 16 universities (8 NZ + 8 AU)
- **Data Includes**:
  - University metadata (name, location, QS rank, logo)
  - Degree programs with requirements
  - Prerequisites by curriculum (NCEA/IB/ATAR)
  - Major specializations
- **Usage**: Referenced by AI service for grounding and by UI for display

### `services/mockDb.ts`

#### Database Interface
```typescript
db = {
  getParents(): ParentProfile[]
  getStudents(parentId?: string): StudentProfile[]
  saveParent(parent: ParentProfile): void
  saveStudent(student: StudentProfile): void
  deleteStudent(id: string): void
}
```

- **Storage**: Browser LocalStorage
- **Isolation**: Students filtered by `parentId` for multi-tenant security
- **Initialization**: Pre-populated with sample data if empty

### `data/assessments/riasec-official.ts`

#### RIASEC Assessment Framework
- 42-question Holland Code assessment
- 6 personality types with validated scoring
- Career-degree mapping algorithms
- Consistency and differentiation analysis

### `data/assessments/tahatu-framework.ts`

#### Tahatu NZ Vocational Framework
- 6 career pathways with Māori names:
  - Hanga (Construction & Infrastructure)
  - Auaha (Manufacturing & Technology)
  - Ahu Whenua (Primary Industries)
  - Ratonga (Services)
  - Hapori (Social & Community Services)
  - Auahatanga (Creative Industries)
- 30 assessment questions across interests, skills, values, workstyle
- NZ labor market outlook data (2024-2034)
- NCEA subject recommendations by pathway

### Backend Services (`api/src/services/`)

#### `emailService.ts`
- Transactional emails via Resend
- Welcome, password reset, subscription notifications

#### `gdprService.ts`
- PII encryption/decryption (AES-256-GCM)
- Data export and deletion
- Consent management

---

## Styling Architecture

### Tailwind CSS Utility-First Approach
- **No Custom CSS Files**: All styling done through Tailwind utility classes
- **Responsive Design**: Mobile-first breakpoints (sm, md, lg, xl)
- **Custom Configuration**: Extended color palette and typography

### Design System

#### Typography
- **Serif**: Merriweather for headings and academic authority
- **Sans**: Inter for body text and data clarity
- **Font Weights**: Bold (700-900) for emphasis, Medium (500) for body

#### Color Palette
- **Primary**: Deep Indigo (#00204E) - `indigo-950`
- **Accent Colors**: 
  - Blue (`blue-600`) - Engineering/STEM
  - Rose (`rose-600`) - Arts/Humanities
  - Emerald (`emerald-600`) - Medicine/Health
  - Amber (`amber-600`) - Business/Commerce
- **Neutrals**: Slate scale for backgrounds and text
- **Semantic**: Success (emerald), Warning (amber), Error (red)

#### Spacing & Layout
- **Border Radius**: Large rounded corners (`rounded-[2.5rem]`, `rounded-[3rem]`) for premium feel
- **Shadows**: Layered shadows (`shadow-xl`, `shadow-2xl`) for depth
- **Gaps**: Consistent spacing scale (4, 6, 8, 10, 12, 16)

#### Micro-Interactions
- **Hover States**: Scale transforms (`hover:scale-105`)
- **Transitions**: Smooth animations (`transition-all duration-500`)
- **Loading States**: Spinner animations and skeleton screens

### Animation System (`styles/animations.css`)

#### Comprehensive Animation Library
- **50+ keyframes** for various effects
- **Entry animations**: fadeIn, slideUp, slideDown, slideLeft, slideRight, scaleIn, bounceIn
- **Attention seekers**: pulse, shake, wiggle, bounce
- **Progress indicators**: spin, progressBar, shimmer
- **Step wizard animations**: stepSlideIn, stepSlideOut, checkmark
- **Utility classes**: animation duration, delay, easing, iteration

#### Onboarding Animations
- Step-by-step transitions with direction awareness
- Confetti celebration on completion
- Interactive spotlight system for guided tours
- Progress indicators with smooth transitions

---

## Authentication Flow

### State Machine
```
landing → login → portal-select → active
```

### Flow Details

1. **Landing Page** (`authState === 'landing'`)
   - Hero section with value proposition
   - Feature grid
   - Call-to-action buttons

2. **Login Page** (`authState === 'login'`)
   - Email/password form (currently mock)
   - Back navigation to landing
   - Security messaging

3. **Portal Selector** (`authState === 'portal-select'`)
   - Choose between Parent Portal or Independent Scholar
   - Sets `portalType` state
   - Transitions to active state

4. **Active Dashboard** (`authState === 'active'`)
   - If no student selected: Profile management view
   - If student selected: Full dashboard with AI planning

---

## Wizard Flow

### 4-Step Smart Survey

#### Step 1: Scholarly Identity
- **Fields**: Name, Age, Current School Year (9-13)
- **Purpose**: Establish basic student profile

#### Step 2: Academic Framework
- **Fields**: Curriculum selection (NCEA, IB, Cambridge)
- **Purpose**: Determine qualification system for calibration
- **Info**: Explains automatic Rank Score/IB/ATAR conversion

#### Step 3: University Goals
- **Fields**: Target University, Degree, Major
- **Purpose**: Set academic aspirations
- **Logic**: Degree options filtered by selected university

#### Step 4: Interests & Routine
- **Fields**: Passions, extracurricular activities, high-performance routine
- **Purpose**: Holistic profile for AI planning
- **Action**: Triggers strategic plan generation

### Wizard State Management
- Progress bar: `(wizardStep / 4) * 100%`
- Form state: `editForm` object updated per step
- Validation: Required fields checked before progression
- Finalization: `handleSaveStudent()` creates/updates profile

---

## AI Integration

### Prompt Engineering Strategy

#### System Knowledge Base
```
- Core curriculum logic (NCEA Rank Scores, IB Points, UCAS Tariffs)
- Verified university repository grounding
- Strategy for Year 11 critical pivot points
- Subject prerequisite matching
```

#### Student Profile Context
```
- Name, age, current year level
- Curriculum system (NCEA/IB/Cambridge)
- Target university and degree
- Interests and extracurriculars
```

#### Output Constraints
```
- Valid JSON (no markdown)
- Curriculum-specific codes (AS91585 for NCEA, HL/SL for IB)
- Complete data (4 terms per year, 7 days per week)
- Type-safe schema validation
```

### JSON Schema Validation
The AI response is validated against a strict TypeScript interface:
- `strategicAnalysis`: Overall strategy text
- `universityGoals`: Array of university matches with pathways
- `termPlan`: 4-term roadmap for current year
- `year12TermPlan`: 4-term roadmap for Year 12
- `weeklySchedule`: 7-day routine with activities

### Error Handling
- **API Failures**: Fallback to default response structure
- **Invalid JSON**: Error logged, graceful degradation
- **Empty Responses**: Default "Calibrating..." message

---

## Environment Configuration

### Vite Configuration (`vite.config.ts`)
- **Port**: 3000
- **Host**: 0.0.0.0 (accessible from network)
- **Environment Variables**: 
  - `GEMINI_API_KEY` loaded from `.env.local`
  - Injected as `process.env.API_KEY` and `process.env.GEMINI_API_KEY`
- **Path Aliases**: `@` resolves to project root

### Required Environment Variables
```bash
GEMINI_API_KEY=your_api_key_here
```

### Build Configuration
- **Output**: `dist/` directory
- **Mode**: Production builds optimized for deployment
- **Preview**: `npm run preview` for production build testing

---

## Type System

### Core Types (`types.ts`)

#### StudentProfile
```typescript
{
  id: string
  parentId: string
  name: string
  age: number
  curriculum: 'NCEA' | 'IB' | 'Cambridge'
  currentYearLevel: number
  targetYearLevel: number
  interests: string[]
  degreeTarget?: string
  majorTarget?: string
  targetUniversities: string[]
  profileColor: 'blue' | 'rose' | 'emerald' | 'amber' | 'indigo' | 'slate'
}
```

#### AIResponse
```typescript
{
  strategicAnalysis: string
  universityGoals: UniversityGoal[]
  termPlan: TermFocus[]
  year12TermPlan: TermFocus[]
  weeklySchedule: { termFocus: string, days: DaySchedule[] }
}
```

#### Pathway
```typescript
{
  type: string
  suitabilityScore: number
  description: string
  universityEntrySummary: string
  pros: string[]
  cons: string[]
  years: YearPlan[]
}
```

---

## Performance Considerations

### Code Splitting
- Single bundle architecture (Vite handles optimization)
- Lazy loading potential for large components

### API Optimization
- Strategic plan cached per student profile (re-fetches on profile change)
- Chat history maintained in memory (not persisted)

### Rendering Optimization
- React.memo potential for expensive components
- Conditional rendering to avoid unnecessary work
- Animation performance with CSS transforms

---

## Security Considerations

### Client-Side Security
- **API Keys**: Stored in environment variables, not in code
- **Data Isolation**: Multi-tenant separation via `parentId` filtering
- **Input Validation**: Form validation before submission
- **XSS Prevention**: React's built-in escaping

### Data Privacy
- **LocalStorage**: Client-side only, no server transmission
- **No Authentication**: Currently mock (production would require backend)
- **Student Data**: Isolated by parent account boundaries

---

## Completed Enhancements

### Phase 4: GDPR Compliance & Security (Completed)
**Services:**
- `api/src/services/gdprService.ts` - PII encryption, data export/deletion
- `api/src/services/emailService.ts` - Transactional emails via Resend

**Components:**
- `components/legal/PrivacyPolicy.tsx` - GDPR-compliant privacy documentation

**Key Features:**
- AES-256-GCM encryption for PII when `PII_ENCRYPTION_KEY` is configured (mandatory in production)
- Data subject rights (Articles 15-21)
- Consent management with version history
- Audit logging

### Phase 5: Payment Integration (Completed)
**Backend Routes:**
- `api/src/routes/subscriptions.ts` - Stripe subscription handling
- `api/src/routes/paypal.ts` - PayPal payment handling
- `api/src/routes/referrals.ts` - Referral system
- `api/src/routes/coupons.ts` - Coupon management

**Components:**
- `components/billing/PricingPage.tsx` - Plan comparison and upgrade
- `components/billing/BillingDashboard.tsx` - Subscription management
- `components/referral/ReferralDashboard.tsx` - Referral tracking

**Key Features:**
- Stripe and PayPal subscription management
- Tiered referral rewards system
- Coupon and promotional code support

### Phase 6: UI/UX Enhancement (Completed)
**Styles:**
- `styles/animations.css` - 50+ animation keyframes

**Components:**
- `components/onboarding/OnboardingFlow.tsx` - 8-step animated wizard
- `components/onboarding/GuidedTour.tsx` - Interactive spotlights
- `components/ui/StepWizard.tsx` - Reusable wizard components

**Key Features:**
- Comprehensive animation library
- Step-by-step onboarding with confetti
- Guided tour system for feature discovery

---

## Planned Enhancements

### Phase 7: School Database & Report Parsing System
*See `docs/archive/school-database-plan.md` for detailed plan*

**New Services:**
- `services/schoolData.ts` - Top 50 NZ Schools database with curriculum offerings
- `services/reportParserService.ts` - AI-powered school report parsing
- `services/cambridgeService.ts` - Cambridge scoring and UCAS calculations

**New Components:**
- `components/SchoolReportUpload.tsx` - Report upload and parsing UI
- `components/IBGuide.tsx` - Detailed IB scoring guide
- `components/CambridgeGuide.tsx` - Cambridge UCAS tariff guide
- `components/CurriculumComparison.tsx` - NCEA vs IB vs Cambridge comparison

**Key Features:**
- School database with curriculum offerings (NCEA/IB/Cambridge)
- AI-powered report parsing for automatic data extraction
- Curriculum detection from school and reports
- Enhanced wizard with school selection

### Phase 8: Advanced Subject Recommendations
*See `docs/archive/comprehensive-university-plan.md` for detailed plan*

**New Services:**
- `services/curriculumEffortService.ts` - Effort level calculations
- `services/subjectRecommendationService.ts` - Subject recommendation engine
- `services/paperAnalysisService.ts` - Paper-level analysis
- `services/opportunityCostService.ts` - Opportunity cost calculations

**New Components:**
- `components/CurriculumEffortComparison.tsx` - Effort comparison UI
- `components/SubjectRecommendations.tsx` - Subject recommendations display
- `components/PaperRecommendations.tsx` - Paper-level recommendations
- `components/OpportunityCostAnalysis.tsx` - Opportunity cost visualization
- `components/SubjectSelectionWizard.tsx` - Subject selection wizard
- `components/SubjectPlanning.tsx` - Year-by-year subject planning

**Key Features:**
- Complete degree/major database for NZ Top 8 and AU Go8
- Subject-level recommendations with opportunity cost analysis
- Paper-level analysis and recommendations
- Curriculum effort comparison system
- Interactive subject planning tools

**Enhanced Data Structures:**
- `CurriculumRequirement` - Detailed NCEA/IB/Cambridge requirements
- `School` - School database with curriculum offerings
- `SchoolReport` - Parsed school report data
- Enhanced `Major` and `Degree` with subject recommendations

## Future Architecture Considerations

### Backend Integration
- **API Layer**: RESTful or GraphQL API for data persistence
- **Authentication**: JWT tokens, OAuth integration
- **Database**: PostgreSQL/MongoDB for production data storage

### Scalability
- **CDN**: Static asset delivery
- **Caching**: API response caching strategies
- **Load Balancing**: Multiple API endpoints

### Feature Enhancements
- **Real-time Updates**: WebSocket integration for live counseling
- **Offline Support**: Service Worker for PWA capabilities
- **Mobile App**: React Native version for native mobile experience

---

## Development Workflow

### Local Development
```bash
npm install
# Set GEMINI_API_KEY in .env.local
npm run dev
```

### Build Process
```bash
npm run build
npm run preview
```

### Code Organization
- **Components**: Feature-based organization in `components/`
- **Services**: Business logic in `services/`
- **Types**: Shared type definitions in `types.ts`
- **Configuration**: Build configs at root level

---

## References

- [React 19 Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Google Gemini API](https://ai.google.dev)
- [TypeScript Documentation](https://www.typescriptlang.org)
