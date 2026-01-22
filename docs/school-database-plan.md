# School Database & Report Parsing System Plan

*This is a detailed plan for Phase 2 of Nexpert enhancements*

## Overview

Build a comprehensive school database with curriculum offerings (NCEA, IB, Cambridge), integrate Top 50 NZ Schools ranking data, and create AI-powered school report parsing to automatically understand student results and recommend appropriate curricula.

## Key Features

### 1. School Database with Curriculum Offerings
- Database of NZ schools with their available curricula (NCEA, IB, Cambridge)
- Integration with Top 50 NZ Schools ranking data
- School metadata (location, type, ranking, strengths)
- Curriculum availability per school

### 2. School Report Parsing
- AI-powered parsing of school reports (PDF/text upload)
- Extract subject grades, credits, levels
- Understand NCEA standards, IB scores, Cambridge grades
- Calculate current performance metrics
- Identify strengths and areas for improvement

### 3. Intelligent Curriculum Detection
- Auto-detect curriculum from school report
- Suggest curriculum based on school offerings and student performance
- Warn if student's curriculum doesn't match school offerings

### 4. Enhanced Cambridge Support
- Full Cambridge (CIE) scoring system
- UCAS tariff point calculations
- A-Level and AS-Level requirements
- Subject prerequisites for Cambridge

## Implementation Details

### Phase 1: School Database

#### 1.1 School Data Types
**Update `types.ts`:**

```typescript
export interface School {
  id: string;
  name: string;
  location: string;
  region: string;
  type: 'Public' | 'Private' | 'Integrated';
  curricula: CurriculumType[]; // ['NCEA', 'IB', 'Cambridge'] or combinations
  ranking?: number; // Top 50 ranking if applicable
  rankingMovement?: string; // e.g., "+1", "-2", "New"
  strengths?: string[]; // e.g., ['STEM', 'Arts', 'Sports']
  website?: string;
  notes?: string; // Additional info about curriculum offerings
}

export interface SchoolReport {
  studentId: string;
  schoolId: string;
  reportDate: Date | string;
  yearLevel: number;
  curriculum: CurriculumType;
  subjects: SubjectResult[];
  overallPerformance?: {
    nceaRankScore?: number;
    ibPoints?: number;
    cambridgeGrades?: string[];
    ucasPoints?: number;
  };
  rawText?: string; // Original report text
  parsedAt: Date | string;
}

export interface SubjectResult {
  subjectName: string;
  level: string; // e.g., "Level 1", "HL", "AS Level"
  grade?: string; // e.g., "Excellence", "7", "A*"
  credits?: number; // For NCEA
  standards?: NCEAStandard[]; // For NCEA
  assessmentType?: 'Internal' | 'External' | 'Coursework' | 'Exam';
}
```

#### 1.2 School Database Service
**Create `services/schoolData.ts`:**

- Top 50 NZ Schools from ranking PDF
- Curriculum offerings for each school
- Search and filter functionality
- School lookup by name

**Key Schools to Include:**
- St. Cuthbert's College (IB)
- ACG Parnell (Cambridge/IB)
- Kristin School (IB)
- St. Kentigern College (NCEA/IB/Cambridge)
- Rangitoto College (NCEA)
- Auckland Grammar (NCEA)
- And all Top 50 schools with their curricula

### Phase 2: School Report Parsing

#### 2.1 Report Parsing Service
**Create `services/reportParserService.ts`:**

- Accept school report text/PDF
- Use Gemini AI to extract structured data
- Identify curriculum type from report format
- Extract subject results, grades, credits
- Calculate performance metrics
- Return structured SchoolReport object

**Parsing Logic:**
- Detect curriculum by keywords/format
- Extract subject names and levels
- Parse NCEA standards and credits
- Parse IB scores (1-7 scale)
- Parse Cambridge grades (A*-U)
- Calculate UCAS points for Cambridge
- Calculate Rank Score for NCEA

#### 2.2 Report Upload Component
**Create `components/SchoolReportUpload.tsx`:**

- File upload (PDF/text)
- Text paste option
- Preview parsed results
- Edit/correct parsing errors
- Save to student profile

### Phase 3: Enhanced Wizard Integration

#### 3.1 School Selection Enhancement
**Update Wizard Step 1:**

- School search/autocomplete
- Show available curricula for selected school
- Auto-detect curriculum from school if only one option
- Show school ranking if in Top 50
- Option to upload school report for auto-fill

#### 3.2 Curriculum Detection
**Update Wizard Step 2:**

- Pre-select curriculum based on school offerings
- Warn if selected curriculum not available at school
- Show curriculum comparison if school offers multiple
- Display school-specific curriculum notes

### Phase 4: Cambridge Full Implementation

#### 4.1 Cambridge Scoring System
**Create `services/cambridgeService.ts`:**

- UCAS tariff point calculations
- A-Level grade to UCAS conversion
- AS-Level calculations
- Subject combination rules
- University entry requirements in UCAS points

**Cambridge Grade System:**
- A-Level: A*, A, B, C, D, E, U
- AS-Level: A, B, C, D, E, U
- UCAS Points: A*=56, A=48, B=40, C=32, D=24, E=16

#### 4.2 Cambridge Guide Page
**Create `components/CambridgeGuide.tsx`:**

- Cambridge scoring breakdown
- UCAS tariff system explanation
- A-Level vs AS-Level comparison
- Subject selection guidance
- University entry requirements

### Phase 5: IB Guide Enhancement

#### 5.1 IB Detailed Guide
**Create `components/IBGuide.tsx`:**

- IB scoring breakdown (max 45 points)
- Subject scoring (max 42 points)
- Core bonus points (TOK + EE matrix)
- Passing requirements
- HL/SL balance requirements
- CAS requirements
- University targets with IB scores

#### 5.2 NCEA vs IB Comparison
**Create `components/CurriculumComparison.tsx`:**

- Side-by-side comparison
- Scoring matrices
- Return-on-effort analysis
- University recognition comparison
- Subject selection flexibility

### Phase 6: School Report Integration

#### 6.1 Profile Enhancement
**Update `StudentProfile`:**

- Add `schoolId` field
- Add `schoolReport` field (SchoolReport object)
- Add `detectedCurriculum` field
- Add `performanceMetrics` field

#### 6.2 Dashboard Integration
**Update `Dashboard.tsx`:**

- Show school ranking badge
- Display curriculum-specific performance metrics
- Show parsed report summary
- Link to full report view

## Implementation Order

1. School Database - Create schoolData.ts with Top 50 schools and curricula
2. School Types - Add School, SchoolReport types to types.ts
3. Report Parser Service - Build AI-powered parsing service
4. Report Upload Component - Create upload UI
5. Wizard Enhancement - Add school selection with curriculum detection
6. Cambridge Service - Full Cambridge scoring implementation
7. IB Guide Component - Detailed IB guide page
8. Cambridge Guide Component - Detailed Cambridge guide page
9. Curriculum Comparison - NCEA vs IB vs Cambridge comparison
10. Dashboard Integration - Show school data and parsed reports
11. System Guide Enhancement - Add new guide pages

## Data Sources

### Top 50 NZ Schools (from PDF)
Schools will be populated with:
- Ranking position
- Curriculum offerings (NCEA/IB/Cambridge)
- Location and type
- Notable strengths

### School Curriculum Data
Based on public information and the ranking PDF:
- St. Cuthbert's College: IB
- ACG Parnell: Cambridge, IB
- Kristin School: IB
- St. Kentigern College: NCEA, IB, Cambridge
- Rangitoto College: NCEA
- Auckland Grammar: NCEA
- And others from Top 50 list

## Technical Considerations

### Report Parsing Accuracy
- Use Gemini AI with structured output
- Provide curriculum-specific parsing templates
- Allow manual correction of parsed data
- Store raw report text for re-parsing

### School Data Maintenance
- Start with Top 50 schools
- Allow manual school addition
- Support curriculum updates per school
- Link to school websites for verification

### Performance
- Cache school data
- Lazy load report parsing
- Optimize school search

## Success Metrics

- Accurate curriculum detection from school selection
- Successful report parsing rate (>90%)
- User satisfaction with auto-filled data
- Reduction in manual data entry time
