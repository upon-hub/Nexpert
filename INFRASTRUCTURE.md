# Nexpert Infrastructure Documentation

## Overview

This document describes the infrastructure architecture, deployment options, and backend configuration for Nexpert.

---

## Current Architecture

### Client-Side Application (Current State)

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser Client                           │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   React     │  │  Tailwind   │  │    LocalStorage         │  │
│  │   19.2.3    │  │    CSS      │  │    (Mock Database)      │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                    Vite Dev Server                          │ │
│  │                    Port: 3000                               │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Google Gemini API                             │
│                    (External Service)                            │
└─────────────────────────────────────────────────────────────────┘
```

### Target Production Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CDN (CloudFlare/AWS)                     │
│                    Static Asset Distribution                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Load Balancer (nginx/ALB)                     │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   API Server    │ │   API Server    │ │   API Server    │
│   (Node.js)     │ │   (Node.js)     │ │   (Node.js)     │
└─────────────────┘ └─────────────────┘ └─────────────────┘
              │               │               │
              └───────────────┼───────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Database Cluster                              │
│              PostgreSQL / MongoDB Atlas                          │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   Redis Cache   │ │   Gemini API    │ │   OpenAI API    │
│                 │ │   (Premium)     │ │   (Premium)     │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

---

## Development Environment

### System Requirements

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| Node.js | 18.x | 20.x LTS |
| npm | 9.x | 10.x |
| RAM | 4 GB | 8 GB |
| Storage | 500 MB | 1 GB |

### Environment Variables

```env
# Required
GEMINI_API_KEY=your_gemini_api_key

# Optional (for future backend)
DATABASE_URL=postgresql://user:pass@localhost:5432/nexpert
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_jwt_secret_key
OPENAI_API_KEY=your_openai_api_key  # For ChatGPT integration

# Feature Flags
ENABLE_PREMIUM_FEATURES=true
ENABLE_AI_CHATBOT=true
```

### Local Development Setup

```bash
# 1. Clone repository
git clone https://github.com/your-org/nexpert.git
cd nexpert

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local with your API keys

# 4. Start development server
npm run dev

# Server runs on http://localhost:3000
```

---

## Data Storage

### Current: LocalStorage Schema

```typescript
// User Accounts
localStorage.setItem('nexpert_accounts', JSON.stringify(UserAccount[]));

// User Sessions
localStorage.setItem('nexpert_session', JSON.stringify(UserSession));

// Parent Profiles
localStorage.setItem('sfp_parents', JSON.stringify(ParentProfile[]));

// Student Profiles
localStorage.setItem('sfp_students', JSON.stringify(StudentProfile[]));

// Profile Revisions
localStorage.setItem('nexpert_profile_revisions', JSON.stringify(ProfileRevision[]));
```

### Future: Database Schema

#### PostgreSQL Schema (Recommended)

```sql
-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    account_type VARCHAR(20) NOT NULL CHECK (account_type IN ('parent', 'student')),
    subscription_tier VARCHAR(20) DEFAULT 'free' CHECK (subscription_tier IN ('free', 'premium', 'family')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true
);

-- Parent Profiles Table
CREATE TABLE parent_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Student Profiles Table
CREATE TABLE student_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES parent_profiles(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    age INTEGER NOT NULL,
    school VARCHAR(255),
    school_id UUID,
    curriculum VARCHAR(20) NOT NULL CHECK (curriculum IN ('NCEA', 'IB', 'Cambridge')),
    current_year_level INTEGER NOT NULL,
    target_year_level INTEGER NOT NULL,
    interests TEXT[],
    sports TEXT[],
    degree_target VARCHAR(255),
    major_target VARCHAR(255),
    target_universities TEXT[],
    profile_color VARCHAR(20),
    assessment_profile JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profile Revisions Table
CREATE TABLE profile_revisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES student_profiles(id) ON DELETE CASCADE,
    revision_number INTEGER NOT NULL,
    changed_by UUID REFERENCES users(id),
    changes JSONB NOT NULL,
    snapshot JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Sessions Table
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscription Table
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    tier VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'cancelled', 'expired')),
    stripe_subscription_id VARCHAR(255),
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_student_profiles_parent_id ON student_profiles(parent_id);
CREATE INDEX idx_profile_revisions_student_id ON profile_revisions(student_id);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
```

---

## Backend API Structure (Future)

### API Endpoints

```
/api/v1
├── /auth
│   ├── POST   /register          # Create new account
│   ├── POST   /login             # Authenticate user
│   ├── POST   /logout            # End session
│   ├── POST   /refresh           # Refresh token
│   └── POST   /password-reset    # Request password reset
│
├── /users
│   ├── GET    /me                # Get current user
│   ├── PUT    /me                # Update current user
│   └── DELETE /me                # Delete account
│
├── /profiles
│   ├── GET    /                  # List all student profiles
│   ├── POST   /                  # Create student profile
│   ├── GET    /:id               # Get profile by ID
│   ├── PUT    /:id               # Update profile
│   ├── DELETE /:id               # Delete profile
│   └── GET    /:id/history       # Get profile revision history
│
├── /assessments
│   ├── POST   /riasec            # Submit RIASEC assessment
│   ├── POST   /tahatu            # Submit Tahatū assessment
│   └── GET    /:profileId        # Get assessment results
│
├── /ai
│   ├── POST   /strategic-plan    # Generate strategic plan (Premium)
│   ├── POST   /chat              # AI counselor chat (Premium)
│   └── GET    /recommendations   # Get AI recommendations
│
├── /universities
│   ├── GET    /                  # List all universities
│   ├── GET    /:id               # Get university details
│   ├── GET    /:id/degrees       # Get degrees for university
│   └── GET    /search            # Search universities
│
└── /subscriptions
    ├── GET    /                  # Get current subscription
    ├── POST   /checkout          # Create checkout session
    ├── POST   /webhook           # Stripe webhook
    └── POST   /cancel            # Cancel subscription
```

### User Management Settings

```typescript
interface UserSettings {
  id: string;
  userId: string;

  // Notification Preferences
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyDigest: boolean;

  // Privacy Settings
  profileVisibility: 'private' | 'family' | 'public';
  shareAssessmentResults: boolean;

  // AI Preferences
  aiChatEnabled: boolean;
  preferredAiModel: 'gemini' | 'chatgpt' | 'auto';

  // Display Settings
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'mi';  // English or Te Reo Māori

  // Subscription
  subscriptionTier: 'free' | 'premium' | 'family';
  subscriptionStatus: 'active' | 'cancelled' | 'expired';

  createdAt: Date;
  updatedAt: Date;
}
```

---

## AI Integration

### Google Gemini API

```typescript
// Configuration
const GEMINI_CONFIG = {
  models: {
    strategic: 'gemini-3-pro-preview',   // Complex reasoning
    chat: 'gemini-3-flash-preview',       // Real-time chat
  },
  rateLimit: {
    free: 10,      // requests per day
    premium: 100,  // requests per day
  },
  timeout: 30000,  // 30 seconds
};
```

### OpenAI ChatGPT Integration (Premium Feature)

```typescript
// Configuration
const OPENAI_CONFIG = {
  models: {
    chat: 'gpt-4-turbo-preview',
    embeddings: 'text-embedding-3-small',
  },
  rateLimit: {
    premium: 50,  // requests per day
  },
  maxTokens: 4096,
};
```

### AI Provider Selection

```typescript
interface AIChatRequest {
  userId: string;
  profileId: string;
  message: string;
  history: ChatMessage[];
  provider?: 'gemini' | 'chatgpt' | 'auto';
}

// Auto-selection logic
function selectAIProvider(user: User, preference: string): string {
  if (preference !== 'auto') return preference;

  // Premium users get ChatGPT for complex queries
  if (user.subscriptionTier === 'premium') {
    return 'chatgpt';
  }

  // Default to Gemini
  return 'gemini';
}
```

---

## Subscription Tiers

### Feature Matrix

| Feature | Free | Premium | Family |
|---------|------|---------|--------|
| Student Profiles | 1 | 5 | Unlimited |
| University Browser | Yes | Yes | Yes |
| Basic Planning | Yes | Yes | Yes |
| RIASEC Assessment | Yes | Yes | Yes |
| Tahatū Assessment | Yes | Yes | Yes |
| AI Strategic Plans | No | Yes | Yes |
| AI Chatbot (Gemini) | No | Yes | Yes |
| AI Chatbot (ChatGPT) | No | Yes | Yes |
| Profile History | 7 days | 1 year | 1 year |
| Priority Support | No | Email | Yes |
| Multi-parent Access | No | No | Yes (2 parents) |

### Pricing Structure (Low-Frequency Use: 1-2x/year)

| Tier | Monthly | Annual (Save ~33%) |
|------|---------|-------------------|
| Free | $0 | $0 |
| Premium | $9.99 | $79.99 |
| Family | $14.99 | $119.99 |

---

## Deployment Options

### Option 1: Vercel (Recommended for MVP)

```yaml
# vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "regions": ["syd1"],  # Sydney for NZ/AU latency
  "env": {
    "GEMINI_API_KEY": "@gemini_api_key"
  }
}
```

### Option 2: AWS (Production Scale)

```yaml
# Infrastructure Components
- CloudFront (CDN)
- Application Load Balancer
- ECS Fargate (Container hosting)
- RDS PostgreSQL (Database)
- ElastiCache Redis (Caching)
- S3 (Static assets)
- Route 53 (DNS)
- ACM (SSL certificates)
```

### Option 3: Docker Compose (Self-Hosted)

**WARNING: Do not use weak or example passwords in production.** Set `POSTGRES_PASSWORD` and `DATABASE_URL` from a secret manager or strong random values.

```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - GEMINI_API_KEY=${GEMINI_API_KEY}
    depends_on:
      - api

  api:
    build: ./api
    ports:
      - "4000:4000"
    environment:
      - DATABASE_URL=postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/nexpert
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - db
      - redis

  db:
    image: postgres:15
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=nexpert
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

### Option 4: Cloudflare (Pages + Workers + D1)

Frontend on **Cloudflare Pages**, API on **Workers**, database on **D1**, cache/files on **KV** and **R2**. See the phased migration docs:

- [docs/cloudflare-phase-0-dns-edge.md](docs/cloudflare-phase-0-dns-edge.md) through [docs/cloudflare-phase-6-decommission.md](docs/cloudflare-phase-6-decommission.md)
- [docs/cloudflare-architecture-comparison.md](docs/cloudflare-architecture-comparison.md) for Current vs Full Cloudflare vs Hybrid (Supabase) comparison.

---

## Security Configuration

### Authentication Flow

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│ Client  │────▶│  Login  │────▶│  API    │────▶│   DB    │
│         │     │ Request │     │ Server  │     │         │
└─────────┘     └─────────┘     └─────────┘     └─────────┘
                                     │
                                     ▼
                              ┌─────────────┐
                              │ JWT Token   │
                              │ Generation  │
                              └─────────────┘
                                     │
                                     ▼
                              ┌─────────────┐
                              │ Return to   │
                              │ Client      │
                              └─────────────┘
```

### Security Headers

```typescript
// Security middleware
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';",
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};
```

### Data Protection

- All passwords hashed using bcrypt (work factor: 12)
- Session tokens signed with RS256
- API keys stored in environment variables
- Database connections use TLS
- Multi-tenant data isolation via parent_id

---

## Monitoring & Logging

### Recommended Stack

| Component | Tool | Purpose |
|-----------|------|---------|
| Error Tracking | Sentry | Exception monitoring |
| APM | DataDog / New Relic | Performance monitoring |
| Logs | CloudWatch / Logtail | Centralized logging |
| Uptime | UptimeRobot | Availability monitoring |
| Analytics | Mixpanel / Amplitude | User behavior |

### Health Check Endpoints

```
GET /api/health         # Basic health check
GET /api/health/ready   # Readiness probe
GET /api/health/live    # Liveness probe
GET /api/health/db      # Database connectivity
GET /api/health/redis   # Cache connectivity
GET /api/health/ai      # AI service availability
```

---

## Backup & Recovery

### Database Backups

```bash
# Daily automated backup
0 2 * * * pg_dump nexpert > /backups/nexpert_$(date +%Y%m%d).sql

# Retention: 30 days
find /backups -name "*.sql" -mtime +30 -delete
```

### Recovery Procedures

1. **Database Recovery**
   ```bash
   psql nexpert < /backups/nexpert_YYYYMMDD.sql
   ```

2. **Point-in-Time Recovery**
   - Configure WAL archiving for PostgreSQL
   - Use `pg_basebackup` for continuous backups

---

## Scaling Considerations

### Horizontal Scaling

- Stateless API servers behind load balancer
- Database read replicas for query scaling
- Redis cluster for session storage

### Vertical Scaling Limits

| Component | Max Recommended |
|-----------|-----------------|
| API Server | 8 vCPU, 16GB RAM |
| Database | 16 vCPU, 64GB RAM |
| Redis | 8 vCPU, 32GB RAM |

---

## Cost Estimation

### Monthly Costs (Production)

| Component | Cost (USD) |
|-----------|------------|
| Vercel Pro | $20 |
| PostgreSQL (Supabase) | $25 |
| Redis (Upstash) | $10 |
| Gemini API | $50-200 |
| OpenAI API | $50-200 |
| Domain & SSL | $2 |
| Monitoring | $25 |
| **Total** | **$182-482** |

---

## Contact

For infrastructure questions or deployment support, contact the development team.

---

*Last Updated: January 2026*
*Version: 0.5.0*
