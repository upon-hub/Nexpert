# Path Selector Implementation Plan

## Overview

Implement a path selection system that allows students to choose between traditional university path, emerging skills path, hybrid path, or exploring mode. This balances generational values and market risks.

## Component: PathSelector.tsx

### Location
`components/PathSelector.tsx`

### Purpose
Allow students to select their learning path during the Smart Wizard flow, with the ability to change paths later.

### Design

```typescript
interface PathOption {
  id: LearningPath;
  title: string;
  titleCN: string; // Chinese title
  description: string;
  descriptionCN: string; // Chinese description
  icon: string; // Icon name
  features: string[];
  featuresCN: string[];
  targetAudience: string;
  targetAudienceCN: string;
  risks: string[];
  risksCN: string[];
  benefits: string[];
  benefitsCN: string[];
}
```

### Path Options

#### 1. Traditional University Path (传统大学路径)
- **Title**: "Traditional University Path"
- **Title CN**: "传统大学路径"
- **Description**: "Focus on university admission, academic achievement, and traditional education credentials."
- **Description CN**: "专注于大学入学、学术成就和传统教育证书。"
- **Target Audience**: Parents and students who value university education
- **Features**:
  - University admission planning
  - Academic grade optimization
  - Scholarship opportunities
  - Degree and major selection
- **Benefits**:
  - Recognized credentials
  - Traditional career paths
  - Parent approval
- **Risks**:
  - High cost
  - May not be necessary in future
  - Time investment

#### 2. Emerging Skills Path (新兴技能路径)
- **Title**: "Emerging Skills Path"
- **Title CN**: "新兴技能路径"
- **Description**: "Focus on Specific Knowledge discovery, AI iteration skills, projects, and knowledge scaling without requiring university."
- **Description CN**: "专注于特定知识发现、AI迭代技能、项目和知识扩展，无需大学。"
- **Target Audience**: Students questioning traditional paths, wanting faster entry to workforce
- **Features**:
  - Specific Knowledge discovery
  - AI iteration mastery
  - Project portfolio building
  - Apprenticeship matching
  - Knowledge scaling (personal brand/software tool)
- **Benefits**:
  - Faster entry to workforce
  - Lower cost
  - Focus on practical skills
  - Flexibility
- **Risks**:
  - Less recognized credentials
  - Parent concerns
  - Uncertain outcomes

#### 3. Hybrid Path (混合路径)
- **Title**: "Hybrid Path"
- **Title CN**: "混合路径"
- **Description**: "Combine university education with skills development - best of both worlds."
- **Description CN**: "结合大学教育和技能发展 - 两全其美。"
- **Target Audience**: Students who want both university and skills
- **Features**:
  - University planning + skills development
  - Academic achievement + project portfolio
  - Degree + skill certifications
  - Traditional credentials + competitive edge
- **Benefits**:
  - Maximum flexibility
  - Covers all bases
  - Appeals to both generations
- **Risks**:
  - Higher workload
  - Higher cost
  - May spread too thin

#### 4. Exploring Mode (探索模式)
- **Title**: "Exploring Mode"
- **Title CN**: "探索模式"
- **Description**: "Not sure yet? Explore all options and discover your Specific Knowledge before committing to a path."
- **Description CN**: "还不确定？探索所有选项，发现您的特定知识，然后再选择路径。"
- **Target Audience**: Students unsure about their path
- **Features**:
  - Access to all tools
  - Specific Knowledge discovery
  - Path comparison tools
  - No pressure to choose immediately
- **Benefits**:
  - No commitment pressure
  - Full exploration
  - Informed decision later
- **Risks**:
  - May delay decisions
  - Less focused approach

### UI Design

```
┌─────────────────────────────────────────────────────────┐
│  Choose Your Learning Path / 选择您的学习路径            │
│                                                         │
│  [Traditional]  [Emerging]  [Hybrid]  [Exploring]      │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  [Selected Path Card]                           │   │
│  │  Title                                          │   │
│  │  Description                                    │   │
│  │                                                 │   │
│  │  ✓ Features:                                   │   │
│  │    • Feature 1                                 │   │
│  │    • Feature 2                                 │   │
│  │                                                 │   │
│  │  ⚠ Risks:                                     │   │
│  │    • Risk 1                                    │   │
│  │    • Risk 2                                    │   │
│  │                                                 │   │
│  │  💡 Benefits:                                  │   │
│  │    • Benefit 1                                 │   │
│  │    • Benefit 2                                 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  [← Back]  [Continue →]                                 │
└─────────────────────────────────────────────────────────┘
```

### Implementation Steps

1. **Create PathSelector Component**
   - Display all 4 path options
   - Show detailed information for selected path
   - Allow selection and confirmation
   - Support bilingual (English/Chinese)

2. **Integrate into Smart Wizard**
   - Add as Step 0 (before current Step 1)
   - Or add as Step 1.5 (between identity and framework)
   - Store selection in StudentProfile.learningPath

3. **Update Dashboard**
   - Show different content based on selected path
   - Traditional: University planning, academic focus
   - Emerging: Projects, skills, knowledge scaling
   - Hybrid: Both combined
   - Exploring: All options available

4. **Path Transition Support**
   - Allow changing path anytime
   - Show transition wizard
   - Preserve existing data
   - Track path changes (pathChangedAt)

5. **Update AI Prompts**
   - Consider learningPath in recommendations
   - Don't bias toward any path
   - Provide path-appropriate advice

## Service: pathService.ts

### Location
`services/pathService.ts`

### Functions

```typescript
// Get path options
export function getPathOptions(): PathOption[];

// Get path details
export function getPathDetails(path: LearningPath): PathOption;

// Compare paths
export function comparePaths(paths: LearningPath[]): PathComparison;

// Recommend path based on profile
export function recommendPath(profile: Partial<StudentProfile>): {
  recommended: LearningPath;
  reasoning: string;
  confidence: number;
};

// Check if path transition is appropriate
export function shouldTransitionPath(
  currentPath: LearningPath,
  profile: StudentProfile
): {
  shouldTransition: boolean;
  recommendedPath?: LearningPath;
  reasoning: string;
};
```

## Dashboard Updates

### Traditional Path Dashboard
- University matching and planning
- Academic grade tracking
- Scholarship opportunities
- Subject recommendations for university

### Emerging Path Dashboard
- Specific Knowledge profile
- AI iteration skills tracking
- Project portfolio
- Apprenticeship opportunities
- Knowledge scaling tools

### Hybrid Path Dashboard
- Combined view of both paths
- University planning + skills development
- Academic + project tracking

### Exploring Mode Dashboard
- All tools available
- Path comparison tools
- Specific Knowledge discovery
- Path recommendation based on discovery

## AI Prompt Updates

### Update geminiService.ts

Add learningPath consideration to prompts:

```typescript
const pathContext = student.learningPath === 'traditional' 
  ? 'Focus on university admission and academic achievement.'
  : student.learningPath === 'emerging'
  ? 'Focus on Specific Knowledge discovery, AI iteration skills, and knowledge scaling without requiring university.'
  : student.learningPath === 'hybrid'
  ? 'Combine university planning with skills development - best of both worlds.'
  : 'Explore all options and help discover Specific Knowledge before committing to a path.';

// Include in prompt
```

### Ensure No Bias

- Don't favor any path in recommendations
- Provide balanced information
- Let user make informed decision
- Support path transitions

## Testing

### Test Cases

1. **Path Selection**
   - Select each path option
   - Verify selection is saved
   - Verify dashboard updates

2. **Path Transition**
   - Change from traditional to emerging
   - Change from emerging to hybrid
   - Verify data preservation
   - Verify dashboard updates

3. **AI Recommendations**
   - Test recommendations for each path
   - Verify no path bias
   - Verify appropriate content

4. **Bilingual Support**
   - Test English interface
   - Test Chinese interface
   - Verify translations

## Success Metrics

- **Path Adoption**: % of students choosing each path
- **Path Transition**: % of students changing paths
- **Satisfaction by Path**: Satisfaction scores for each path
- **Completion Rate**: % completing setup for each path

---

*Last Updated: February 2026*
*Status: Implementation Plan - Ready for Development*
