# Comprehensive University Database & Subject Recommendation System Plan

*This is a detailed plan for Phase 3 of Nexpert enhancements*

## Overview

Expand Nexpert to include comprehensive degree and major data for all NZ Top 8 and AU Go8 universities, with complete entry requirements for NCEA, IB, and Cambridge. Build an intelligent subject recommendation system that analyzes opportunity costs and helps students make informed choices about their high school subjects based on their university goals.

## Key Features

### 1. Comprehensive University Database
- All degrees and majors for NZ Top 8 universities
- All degrees and majors for AU Go8 universities
- Complete entry requirements for each curriculum (NCEA, IB, Cambridge)
- Subject prerequisites for each degree/major
- Effort level indicators for each curriculum pathway

### 2. Curriculum Effort & Requirement Comparison
- Show students that NCEA, IB, and Cambridge have different requirements
- Display effort levels and workload comparisons
- Highlight opportunity costs of each curriculum choice
- Show which curriculum is best suited for specific university goals

### 3. Subject-Level Recommendations
- For each paper/subject student is taking, recommend:
  - Optimal subject choices based on degree goals
  - Alternative options with opportunity cost analysis
  - Effort vs reward trade-offs
  - Prerequisite fulfillment tracking

### 4. Opportunity Cost Analysis
- Compare different subject combinations
- Show what doors open/close with each choice
- Calculate effort required for each pathway
- Recommend optimal path based on student goals

## Implementation Details

### Phase 1: Comprehensive University Database Expansion

#### 1.1 Enhanced University Data Structure
**Update `types.ts` and `services/universityData.ts`:**

```typescript
export interface CurriculumRequirement {
  ncea: {
    rankScore: string; // e.g., "260 Rank Score"
    specificRequirements: string[]; // e.g., ["14 credits Calculus", "14 credits Physics"]
    approvedSubjects: string[];
    literacyNumeracy: boolean;
  };
  ib: {
    points: string; // e.g., "33 Points"
    hlRequirements: string[]; // e.g., ["Mathematics HL", "Physics HL"]
    slRequirements: string[];
    tokEE: string; // e.g., "No E grade"
    cas: boolean;
  };
  cambridge: {
    ucasPoints: string; // e.g., "120 UCAS points"
    aLevels: string[]; // e.g., ["Mathematics A-Level", "Physics A-Level"]
    asLevels: string[];
    specificGrades: Record<string, string>; // e.g., {"Mathematics": "A", "Physics": "B"}
  };
  effortLevel: {
    ncea: 'Low' | 'Medium' | 'High' | 'Very High';
    ib: 'Low' | 'Medium' | 'High' | 'Very High';
    cambridge: 'Low' | 'Medium' | 'High' | 'Very High';
  };
}

export interface Major {
  name: string;
  description: string;
  careerPath: string[];
  prerequisites: CurriculumRequirement;
  subjectRecommendations: {
    essential: string[]; // Must-have subjects
    recommended: string[]; // Highly recommended
    beneficial: string[]; // Helpful but not required
  };
  opportunityCosts?: {
    ifNotTaken: string[]; // What doors close
    alternatives: string[]; // Alternative paths
  };
}

export interface Degree {
  name: string;
  type: 'Undergraduate' | 'Postgraduate';
  duration: string;
  majors: Major[];
  generalRequirements: CurriculumRequirement;
  notes?: string; // Curriculum-specific notes
}
```

#### 1.2 University Database Expansion
**Update `services/universityData.ts`:**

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

**For each university, include:**
- All undergraduate degrees
- All majors within each degree
- Complete entry requirements for NCEA, IB, Cambridge
- Subject prerequisites
- Effort level indicators

### Phase 2: Curriculum Effort & Requirement System

#### 2.1 Effort Level Calculator
**Create `services/curriculumEffortService.ts`:**

- Calculate effort levels for each curriculum
- Compare requirements across curricula
- Show workload differences
- Highlight opportunity costs

**Effort Level Factors:**
- Number of subjects required
- Assessment types (exams vs coursework)
- External vs internal assessment ratio
- Research/extended project requirements
- Core requirements (TOK, EE, CAS for IB)

#### 2.2 Curriculum Comparison Component
**Create `components/CurriculumEffortComparison.tsx`:**

- Side-by-side effort comparison
- Requirement differences visualization
- Workload estimates
- Best-fit curriculum recommendation

### Phase 3: Subject Recommendation Engine

#### 3.1 Subject Recommendation Service
**Create `services/subjectRecommendationService.ts`:**

**Functions:**
- `recommendSubjects(studentProfile, targetDegree, targetMajor)`
  - Returns optimal subject combination
  - Shows alternatives with opportunity costs
  - Calculates effort for each option

- `analyzeOpportunityCost(currentSubjects, alternativeSubjects, goals)`
  - Shows what opens/closes with each choice
  - Calculates effort differences
  - Recommends optimal path

- `checkPrerequisites(studentSubjects, degreeRequirements)`
  - Validates current subjects meet requirements
  - Identifies missing prerequisites
  - Suggests subject changes needed

**Subject Recommendation Logic:**
```typescript
interface SubjectRecommendation {
  subject: string;
  level: string; // e.g., "Level 3", "HL", "A-Level"
  priority: 'Essential' | 'Highly Recommended' | 'Beneficial' | 'Optional';
  reason: string;
  opportunityCost: {
    ifNotTaken: string[]; // Degrees/majors that become unavailable
    effortLevel: 'Low' | 'Medium' | 'High';
    alternatives: string[]; // Alternative subjects
  };
  alternatives?: {
    subject: string;
    tradeOff: string; // What you gain/lose
    effortDifference: string;
  }[];
}
```

#### 3.2 Subject Recommendation Component
**Create `components/SubjectRecommendations.tsx`:**

- Display recommended subjects for current year
- Show opportunity cost analysis
- Display alternatives with trade-offs
- Visualize prerequisite fulfillment
- Show effort vs reward comparison

### Phase 4: Paper-Level Recommendations

#### 4.1 Paper Analysis Service
**Create `services/paperAnalysisService.ts`:**

- Analyze each paper/subject student is taking
- Check alignment with degree goals
- Identify gaps and opportunities
- Recommend paper-level changes

**Paper Analysis:**
- Current paper → Degree alignment score
- Missing papers → Required for goals
- Alternative papers → Better options with trade-offs
- Effort analysis → Workload comparison

#### 4.2 Paper Recommendation Component
**Create `components/PaperRecommendations.tsx`:**

- Show current papers with alignment scores
- Highlight papers that don't align with goals
- Recommend paper swaps with opportunity cost
- Show effort impact of changes

### Phase 5: Opportunity Cost Visualization

#### 5.1 Opportunity Cost Calculator
**Create `services/opportunityCostService.ts`:**

- Calculate what degrees/majors become unavailable
- Show alternative pathways
- Compare effort levels
- Generate "if-then" scenarios

**Opportunity Cost Analysis:**
```typescript
interface OpportunityCostAnalysis {
  currentPath: {
    subjects: string[];
    availableDegrees: string[];
    effortLevel: string;
  };
  alternativePaths: {
    subjects: string[];
    availableDegrees: string[];
    effortLevel: string;
    tradeOffs: {
      gain: string[];
      lose: string[];
      effortChange: string;
    };
  }[];
  recommendation: {
    optimalPath: string[];
    reasoning: string;
    effortVsReward: string;
  };
}
```

#### 5.2 Opportunity Cost Component
**Create `components/OpportunityCostAnalysis.tsx`:**

- Visualize current path vs alternatives
- Show degree availability matrix
- Display effort vs reward graph
- Interactive "what-if" scenarios

### Phase 6: Enhanced Guides & Documentation

#### 6.1 Curriculum Requirement Guides
**Update existing guides:**

- NCEA Guide: Rank Score requirements, subject combinations
- IB Guide: Points requirements, HL/SL balance, TOK/EE
- Cambridge Guide: UCAS points, A-Level requirements

**Add to each guide:**
- Effort level indicators
- Comparison with other curricula
- Opportunity cost considerations
- Subject selection strategies

#### 6.2 Subject Selection Wizard
**Create `components/SubjectSelectionWizard.tsx`:**

- Step-by-step subject selection
- Real-time prerequisite checking
- Opportunity cost warnings
- Effort level indicators
- Degree goal alignment

### Phase 7: Dashboard Integration

#### 7.1 Enhanced Dashboard
**Update `components/Dashboard.tsx`:**

- Show curriculum-specific requirements for target degrees
- Display effort level comparisons
- Show subject alignment scores
- Highlight opportunity costs
- Recommend curriculum if multiple options

#### 7.2 Subject Planning View
**Create `components/SubjectPlanning.tsx`:**

- Year-by-year subject planning
- Prerequisite tracking
- Degree goal alignment
- Opportunity cost analysis
- Effort level visualization

## Implementation Order

1. Enhanced Types - Add CurriculumRequirement and enhanced structures
2. University Database Expansion - Add all degrees/majors for NZ8 and AU8
3. Curriculum Effort Service - Build effort level calculator
4. Subject Recommendation Service - Build recommendation engine
5. Opportunity Cost Service - Build opportunity cost calculator
6. Paper Analysis Service - Build paper-level analysis
7. Subject Recommendation Components - Build UI components
8. Opportunity Cost Visualization - Build visualization components
9. Subject Selection Wizard - Build selection wizard
10. Dashboard Integration - Integrate into main dashboard
11. Guide Updates - Update all guides with new information

## Data Requirements

### NZ Top 8 Universities - Complete Degree/Major Data
For each university, need:
- All undergraduate degrees
- All majors within degrees
- NCEA requirements (Rank Score + specific subjects)
- IB requirements (Points + HL/SL subjects)
- Cambridge requirements (UCAS points + A-Level subjects)
- Subject prerequisites
- Effort level indicators

### AU Go8 Universities - Complete Degree/Major Data
Same structure as NZ universities with:
- ATAR requirements (for AU students)
- NCEA conversion (for NZ students)
- IB requirements
- Cambridge requirements

### Subject Database
- All NCEA subjects (Level 1, 2, 3)
- All IB subjects (HL/SL options)
- All Cambridge subjects (A-Level/AS-Level)
- Prerequisite chains
- Effort levels per subject

## Technical Considerations

### Data Volume
- Large database of degrees/majors
- Efficient search and filtering
- Lazy loading for performance
- Caching strategies

### Recommendation Accuracy
- Use AI for complex recommendations
- Ground in verified university data
- Allow manual overrides
- Explain reasoning clearly

### Opportunity Cost Calculation
- Real-time calculation
- Visual representation
- Interactive scenarios
- Clear trade-off explanations

## Success Metrics

- Complete degree/major coverage for NZ8 and AU8
- Accurate curriculum requirement display
- Useful subject recommendations
- Clear opportunity cost visualization
- Student understanding of curriculum differences
