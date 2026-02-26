# Nexpert Master Implementation Plan

## Overview

This master plan consolidates all enhancement phases for Nexpert.app:
1. **Assessment Integration & Enhanced Wizard** (Phase 1 - COMPLETED)
2. **Backend & Infrastructure** (Phase 2 - COMPLETED)
3. **Business Features** (Phase 3 - COMPLETED)
4. **GDPR Compliance & Security** (Phase 4 - COMPLETED)
5. **Data Enhancement** (Phase 5 - COMPLETED)
6. **UI/UX Enhancement** (Phase 6 - COMPLETED)
7. **School Database & Report Parsing System** (Phase 7 - PLANNED)
8. **Advanced Subject Recommendations** (Phase 8 - PLANNED)
9. **Future Learning Framework: AI-Driven Apprenticeship** (Phase 9 - STRATEGIC PRIORITY)

## Current Status

### ✅ Phase 1: Assessment Integration & Enhanced Wizard (COMPLETED)
- User management system with authentication
- Profile management and revision tracking
- RIASEC and Tahatū assessments
- Assessment-based recommendations
- Enhanced wizard flow

### ✅ Phase 2: Backend & Infrastructure (COMPLETED)
- Express/Node.js API server
- PostgreSQL database with Redis caching
- JWT authentication
- Self-hosted VPS deployment documentation

### ✅ Phase 3: Business Features (COMPLETED)
- Stripe payment integration with subscriptions
- PayPal payment integration
- Tiered referral reward system (Starter, Advocate, Champion, Ambassador)
- Coupon management

### ✅ Phase 4: GDPR Compliance & Security (COMPLETED)
- AES-256-GCM encryption for PII
- Data subject rights (Articles 15-21)
- Consent management with version history
- Audit logging
- Comprehensive privacy policy

### ✅ Phase 5: Data Enhancement (COMPLETED)
- Real university rankings (QS 2024, THE 2024, ARWU 2023)
- NZ8 and Go8 detailed program requirements
- 10-year education trend projections (2024-2034)
- Enhanced Tahatu NZ vocational framework with labor market data

### ✅ Phase 6: UI/UX Enhancement (COMPLETED)
- Animated onboarding flow (8 steps)
- Guided tour system for feature discovery
- Step wizard components with transitions
- CSS animations library (50+ keyframes)
- Landing page redesign with all features

### 🚧 Phase 7: School Database & Report Parsing (IN PROGRESS)
**Backend Services:** COMPLETE
- schoolData.ts - 50 NZ schools with curricula
- reportParserService.ts - AI parsing with curriculum detection
- cambridgeService.ts - UCAS calculations
- curriculumEffortService.ts - Effort comparison

**UI Components:** IN PROGRESS
- IBGuide.tsx - IB scoring guide with interactive calculators
- CambridgeGuide.tsx - UCAS tariff guide
- CurriculumComparison.tsx - NCEA vs IB vs Cambridge comparison
- SchoolReportUpload.tsx - Report parsing UI
- SchoolAutocomplete.tsx - School search for wizard

**NCEA 2027 Changes:** Aware of upcoming changes to achievement standards

### 📋 Phase 8: Advanced Subject Recommendations (PLANNED)
- Complete degree/major database for NZ8 and AU8
- Subject-level recommendations with opportunity cost
- Paper-level analysis and recommendations

---

## Phase 7: School Database & Report Parsing System

### Objectives
- Build comprehensive school database with Top 50 NZ Schools
- Integrate curriculum offerings (NCEA, IB, Cambridge) per school
- Create AI-powered school report parsing
- Auto-detect curriculum from school and reports
- Enhance wizard with school selection

### Implementation Tasks

#### Task 1: School Database Foundation
**Priority: High**

1. **Add School Types** (`types.ts`)
   - `School` interface with curriculum offerings
   - `SchoolReport` interface for parsed reports
   - `SubjectResult` interface for report data

2. **Create School Database** (`services/schoolData.ts`)
   - Top 50 NZ Schools from ranking PDF
   - Curriculum offerings per school
   - School search and lookup functions
   - Integration with ranking data

**Key Schools Data Needed:**
- St. Cuthbert's College (#1) - IB
- ACG Parnell (#2) - Cambridge, IB
- Kristin School (#3) - IB
- Pinehurst School (#4) - Cambridge, IB
- Diocesan School for Girls (#5) - NCEA, IB
- Rangitoto College (#6) - NCEA
- St. Kentigern College (#7) - NCEA, IB, Cambridge
- Rangi Ruru Girls' School (#8) - NCEA, IB
- Auckland Grammar School (#9) - NCEA
- Baradene College (#10) - NCEA, IB
- And all Top 50 schools

#### Task 2: School Report Parsing
**Priority: High**

1. **Report Parser Service** (`services/reportParserService.ts`)
   - Accept PDF/text input
   - Use Gemini AI for structured extraction
   - Detect curriculum type (NCEA/IB/Cambridge)
   - Extract subject results, grades, credits
   - Calculate performance metrics
   - Return structured SchoolReport

2. **Report Upload Component** (`components/SchoolReportUpload.tsx`)
   - File upload interface
   - Text paste option
   - Parsing preview
   - Manual correction capability
   - Save to profile

#### Task 3: Cambridge Full Implementation
**Priority: High**

1. **Cambridge Service** (`services/cambridgeService.ts`)
   - UCAS tariff calculations
   - A-Level grade conversions
   - AS-Level calculations
   - Subject combination rules

2. **Cambridge Guide** (`components/CambridgeGuide.tsx`)
   - UCAS tariff system explanation
   - A-Level vs AS-Level comparison
   - Entry requirements display

#### Task 4: IB Guide Enhancement
**Priority: Medium**

1. **IB Guide Component** (`components/IBGuide.tsx`)
   - IB scoring breakdown (max 45 points)
   - Subject scoring (max 42 points)
   - TOK + EE bonus matrix
   - Passing requirements
   - HL/SL balance requirements
   - CAS requirements

#### Task 5: Curriculum Comparison
**Priority: Medium**

1. **Curriculum Comparison Component** (`components/CurriculumComparison.tsx`)
   - NCEA vs IB vs Cambridge side-by-side
   - Effort level comparison
   - Scoring matrices
   - Return-on-effort analysis
   - University recognition comparison

#### Task 6: Wizard Integration
**Priority: High**

1. **Enhanced Wizard Step 1**
   - School search/autocomplete
   - Show available curricula
   - Auto-detect curriculum
   - School ranking display
   - Report upload option

2. **Enhanced Wizard Step 2**
   - Pre-select curriculum based on school
   - Curriculum availability warnings
   - Curriculum comparison display

---

## Phase 8: Comprehensive University Database & Subject Recommendations

### Objectives
- Expand to ALL degrees and majors for NZ Top 8 and AU Go8
- Complete entry requirements for NCEA, IB, Cambridge
- Subject-level recommendation engine
- Paper-level analysis with opportunity costs
- Curriculum effort comparison system

### Implementation Tasks

#### Task 1: Enhanced University Data Structure
**Priority: Critical**

1. **Update Types** (`types.ts`)
   - `CurriculumRequirement` with detailed NCEA/IB/Cambridge requirements
   - Enhanced `Major` with subject recommendations
   - Enhanced `Degree` with effort levels
   - Opportunity cost structures

2. **University Database Expansion** (`services/universityData.ts`)
   - All undergraduate degrees for NZ Top 8
   - All undergraduate degrees for AU Go8
   - All majors within each degree
   - Complete entry requirements per curriculum
   - Subject prerequisites
   - Effort level indicators

**NZ Top 8 Universities:**
1. University of Auckland
2. University of Otago
3. Victoria University of Wellington
4. University of Canterbury
5. Massey University
6. University of Waikato
7. Auckland University of Technology (AUT)
8. Lincoln University

**AU Go8 Universities:**
1. University of Melbourne
2. Australian National University (ANU)
3. University of Sydney
4. University of Queensland
5. University of New South Wales (UNSW)
6. Monash University
7. University of Western Australia (UWA)
8. University of Adelaide

#### Task 2: Curriculum Effort System
**Priority: High**

1. **Curriculum Effort Service** (`services/curriculumEffortService.ts`)
   - Calculate effort levels per curriculum
   - Compare workload differences
   - Highlight opportunity costs
   - Recommend best-fit curriculum

2. **Effort Comparison Component** (`components/CurriculumEffortComparison.tsx`)
   - Visual effort comparison
   - Workload estimates
   - Best-fit recommendations

#### Task 3: Subject Recommendation Engine
**Priority: Critical**

1. **Subject Recommendation Service** (`services/subjectRecommendationService.ts`)
   - Recommend optimal subject combinations
   - Analyze opportunity costs
   - Check prerequisite fulfillment
   - Calculate effort for each option

2. **Subject Recommendations Component** (`components/SubjectRecommendations.tsx`)
   - Display recommended subjects
   - Show opportunity cost analysis
   - Display alternatives with trade-offs
   - Visualize prerequisite fulfillment

#### Task 4: Paper-Level Analysis
**Priority: High**

1. **Paper Analysis Service** (`services/paperAnalysisService.ts`)
   - Analyze each paper/subject
   - Check alignment with degree goals
   - Identify gaps and opportunities
   - Recommend paper-level changes

2. **Paper Recommendations Component** (`components/PaperRecommendations.tsx`)
   - Show current papers with alignment scores
   - Highlight misaligned papers
   - Recommend swaps with opportunity cost
   - Show effort impact

#### Task 5: Opportunity Cost System
**Priority: High**

1. **Opportunity Cost Service** (`services/opportunityCostService.ts`)
   - Calculate degree availability changes
   - Show alternative pathways
   - Compare effort levels
   - Generate "if-then" scenarios

2. **Opportunity Cost Visualization** (`components/OpportunityCostAnalysis.tsx`)
   - Visualize current vs alternatives
   - Degree availability matrix
   - Effort vs reward graph
   - Interactive scenarios

#### Task 6: Subject Planning Tools
**Priority: Medium**

1. **Subject Selection Wizard** (`components/SubjectSelectionWizard.tsx`)
   - Step-by-step selection
   - Real-time prerequisite checking
   - Opportunity cost warnings
   - Effort level indicators

2. **Subject Planning View** (`components/SubjectPlanning.tsx`)
   - Year-by-year planning
   - Prerequisite tracking
   - Degree goal alignment
   - Opportunity cost analysis

---

## Consolidated Implementation Order

### Phase 7A: School Database Foundation
1. School types and data structures
2. School database with Top 50 schools
3. School search and lookup

### Phase 7B: Report Parsing
4. Report parser service
5. Report upload component
6. Wizard integration with school selection

### Phase 7C: Cambridge & IB Guides
7. Cambridge service and guide
8. IB guide component
9. Curriculum comparison component

### Phase 8A: University Database Expansion
10. Enhanced university types
11. Expand university database (NZ8 + AU8)
12. Complete entry requirements

### Phase 8B: Subject Recommendation System
13. Curriculum effort service
14. Subject recommendation service
15. Paper analysis service
16. Opportunity cost service

### Phase 8C: UI Components
17. Subject recommendation components
18. Paper recommendation components
19. Opportunity cost visualization
20. Subject selection wizard
21. Subject planning view

### Phase 8D: Integration & Polish
22. Dashboard integration
23. System guide enhancements
24. Documentation updates

---

## File Structure

### New Services
- `services/schoolData.ts`
- `services/reportParserService.ts`
- `services/cambridgeService.ts`
- `services/curriculumEffortService.ts`
- `services/subjectRecommendationService.ts`
- `services/paperAnalysisService.ts`
- `services/opportunityCostService.ts`

### New Components
- `components/SchoolReportUpload.tsx`
- `components/IBGuide.tsx`
- `components/CambridgeGuide.tsx`
- `components/CurriculumComparison.tsx`
- `components/CurriculumEffortComparison.tsx`
- `components/SubjectRecommendations.tsx`
- `components/PaperRecommendations.tsx`
- `components/OpportunityCostAnalysis.tsx`
- `components/SubjectSelectionWizard.tsx`
- `components/SubjectPlanning.tsx`

### Modified Files
- `types.ts` - Add School, SchoolReport, CurriculumRequirement types
- `services/universityData.ts` - Expand to all degrees/majors
- `App.tsx` - Enhanced wizard with school selection
- `components/Dashboard.tsx` - School info and subject recommendations
- `components/SystemGuide.tsx` - IB, Cambridge, Comparison guides

---

## Data Requirements

### School Database
- Top 50 NZ Schools with rankings
- Curriculum offerings per school
- School locations and types
- Notable strengths

### University Database
- All undergraduate degrees for 16 universities
- All majors within degrees
- Complete NCEA requirements (Rank Score + subjects)
- Complete IB requirements (Points + HL/SL)
- Complete Cambridge requirements (UCAS + A-Levels)
- Subject prerequisites
- Effort level indicators

### Subject Database
- NCEA subjects (Level 1, 2, 3)
- IB subjects (HL/SL options)
- Cambridge subjects (A-Level/AS-Level)
- Prerequisite chains
- Effort levels per subject

---

## Success Criteria

### Phase 7 Success
- ✅ School database with Top 50 schools
- ✅ Accurate curriculum detection
- ✅ Successful report parsing (>90% accuracy)
- ✅ Cambridge and IB guides complete

### Phase 8 Success
- ✅ Complete degree/major coverage for NZ8 and AU8
- ✅ Accurate curriculum requirement display
- ✅ Useful subject recommendations
- ✅ Clear opportunity cost visualization
- ✅ Student understanding of curriculum differences

---

## Documentation Updates Required

1. **architecture.md** - Add school database, report parsing, subject recommendation sections
2. **project-status.md** - Update with Phase 2 and Phase 3 progress
3. **changelog.md** - Document all new features and changes

---

## Next Steps

1. Begin Phase 7A: School Database Foundation
2. Implement school types and database
3. Create report parsing service
4. Build Cambridge and IB guides
5. Expand university database
6. Build subject recommendation system
7. Create opportunity cost analysis
8. Integrate everything into dashboard

---

## Phase 9: Future Learning Framework - AI-Driven Apprenticeship & Specific Knowledge Discovery

### Strategic Priority: CRITICAL

**See `docs/future-learning-framework.md` for comprehensive strategic framework**

### Overview

Transform Nexpert from a traditional academic planning tool to a **future-ready learning platform** that prepares students for the next five years. The most critical skill for new graduates is the ability to iterate quickly with AI, not static knowledge from degrees.

### Core Principles

1. **AI Iteration Mastery** - Most critical skill for next 5 years
2. **Specific Knowledge Discovery** - Find unique interests that create competitive moats
3. **Apprenticeship Model** - Learn by doing, not static courses
4. **Knowledge Scaling** - Build personal brands or software tools
5. **Overwhelm Support** - Push through difficult learning phases

### Implementation Tasks

#### Task 0: Path Selector System (IMMEDIATE - RISK BALANCE)
**Priority: Critical**

**Purpose**: Balance generational values - support both traditional university path and emerging skills path.

1. **Path Selector Component** (`components/PathSelector.tsx`)
   - Four path options: Traditional, Emerging, Hybrid, Exploring
   - Bilingual support (English/Chinese)
   - Detailed path information (features, risks, benefits)
   - Path selection and confirmation

2. **Path Service** (`services/pathService.ts`)
   - Path options and details
   - Path comparison tools
   - Path recommendation algorithm
   - Path transition support

3. **Smart Wizard Integration**
   - Add path selection step
   - Store in StudentProfile.learningPath
   - Update dashboard based on path

4. **Dashboard Updates**
   - Traditional path: University planning focus
   - Emerging path: Skills and projects focus
   - Hybrid path: Combined view
   - Exploring mode: All tools available

**Files:**
- `components/PathSelector.tsx` - Path selection UI
- `services/pathService.ts` - Path management logic
- `components/Dashboard.tsx` - Path-based content display
- `types.ts` - Already updated with LearningPath type

**See `docs/path-selector-implementation.md` for detailed implementation plan**

#### Task 1: Enhanced Assessment System (IMMEDIATE)
**Priority: Critical**

1. **Update RIASEC Assessment**
   - Add "Effortless Interest" questions
   - Identify Specific Knowledge areas
   - Calculate Knowledge Uniqueness Score

2. **New Assessment: Specific Knowledge Discovery**
   - Interest Intensity Survey
   - Unique Combination Finder
   - Knowledge Scaling Readiness assessment

**Files:**
- `components/RIASECAssessment.tsx` - Enhanced with Specific Knowledge questions
- `components/SpecificKnowledgeAssessment.tsx` - New assessment component
- `services/specificKnowledgeService.ts` - Discovery algorithms

#### Task 2: AI Co-Pilot Integration (HIGH PRIORITY)
**Priority: Critical**

1. **AI Co-Pilot Component** (`components/AICoPilot.tsx`)
   - Always-on AI assistant for rapid iteration
   - Project scaffolding generation
   - Code generation for software tools
   - Content creation for personal brands
   - Iteration tracking

2. **AI Iteration Service** (`services/aiIterationService.ts`)
   - Track iteration velocity
   - Measure AI tool proficiency
   - Generate project ideas
   - Rapid prototyping assistance

**Features:**
- ChatGPT, Claude, GitHub Copilot integration
- Project idea generation based on Specific Knowledge
- Iteration cycle tracking
- AI tool proficiency scores

#### Task 3: Apprenticeship Dashboard (HIGH PRIORITY)
**Priority: High**

1. **Apprenticeship Dashboard** (`components/ApprenticeshipDashboard.tsx`)
   - Project Portfolio (real-world projects)
   - Mentor Network connections
   - Skill Badges (industry-recognized)
   - Learning Paths (skill-based, not course-based)

2. **Apprenticeship Service** (`services/apprenticeshipService.ts`)
   - Mentor matching algorithm
   - Project progress tracking
   - Skill verification system
   - Apprenticeship relationship management

**Features:**
- Real-world project marketplace
- Mentor-student matching
- Skill badge system
- Portfolio building tools

#### Task 4: Knowledge Scaling Tools (MEDIUM PRIORITY)
**Priority: Medium**

1. **Knowledge Scaling Component** (`components/KnowledgeScaling.tsx`)
   - Personal Brand Builder
   - Software Tool Builder
   - Scaling Metrics dashboard
   - Launch Strategy guide

2. **Scaling Service** (`services/scalingService.ts`)
   - Content idea generation
   - Market opportunity analysis
   - Scaling metrics tracking
   - Launch strategy generation

**Features:**
- Personal brand content strategy
- Software tool MVP development
- Market fit analysis
- Growth tracking

#### Task 5: Overwhelm Support System (MEDIUM PRIORITY)
**Priority: Medium**

1. **Learning Support Component** (`components/LearningSupport.tsx`)
   - Overwhelm detection
   - Breakthrough strategies
   - Micro-learning paths
   - Progress visualization

2. **Learning Support Service** (`services/learningSupportService.ts`)
   - Overwhelm pattern detection
   - Personalized strategy generation
   - Breakthrough progress tracking
   - Community support connections

**Features:**
- Overwhelm detection algorithms
- Personalized breakthrough strategies
- Micro-learning path generation
- Support community network

### Updated Data Structures

#### Enhanced StudentProfile
```typescript
specificKnowledge?: {
  effortlessInterests: string[];
  uniqueCombinations: string[];
  knowledgeUniquenessScore: number;
  competitiveMoat: string;
};

aiIterationProfile?: {
  aiToolProficiency: Record<string, number>;
  iterationVelocity: number;
  averageIterationTime: number;
  projectsCompleted: number;
};

apprenticeshipProfile?: {
  mentorId?: string;
  activeProjects: Project[];
  skillBadges: SkillBadge[];
  apprenticeshipLevel: string;
  realWorldExperience: number;
};

scalingProfile?: {
  scalingPath: 'Personal Brand' | 'Software Tool' | 'Both';
  personalBrand?: PersonalBrandMetrics;
  softwareTool?: SoftwareToolMetrics;
};

learningResilience?: {
  overwhelmDetectionScore: number;
  breakthroughRate: number;
  microLearningPreference: boolean;
  supportNetworkSize: number;
};
```

### Updated AI Prompts

Strategic plan generation must now consider:
- Specific Knowledge discovery and competitive moats
- AI iteration skill development
- Apprenticeship opportunities
- Knowledge scaling pathways
- Overwhelm support strategies

### Success Metrics

**New Critical Metrics:**
- Iteration Velocity (projects/month)
- AI Tool Proficiency scores
- Knowledge Uniqueness Score
- Real-World Project Completion
- Personal Brand Growth / Software Tool Success
- Overwhelm Recovery Rate

### Implementation Timeline

**Immediate (Next 2 Weeks):**
- Update RIASEC with Specific Knowledge questions
- Add Specific Knowledge discovery to Smart Wizard
- Update AI prompts

**Short-Term (Next Month):**
- Build AI Co-Pilot component
- Create AI iteration tracking
- Foundation for apprenticeship dashboard

**Medium-Term (Next 3 Months):**
- Complete apprenticeship matching
- Build knowledge scaling tools
- Implement overwhelm support

**Long-Term (Next 6 Months):**
- Full apprenticeship marketplace
- AI-powered project generation
- Community support network

---

*Last Updated: February 2026*
*Status: Phases 1-6 Complete, Phases 7-8 Ready, Phase 9 Strategic Priority*
