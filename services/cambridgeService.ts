/**
 * Cambridge International Examinations (CIE) Service
 * Handles UCAS tariff calculations, grade conversions, and Cambridge-specific requirements
 */

// UCAS Tariff Points for A-Level grades
export const A_LEVEL_UCAS_POINTS: Record<string, number> = {
  'A*': 56,
  'A': 48,
  'B': 40,
  'C': 32,
  'D': 24,
  'E': 16,
  'U': 0
};

// UCAS Tariff Points for AS-Level grades (half of A-Level)
export const AS_LEVEL_UCAS_POINTS: Record<string, number> = {
  'A': 24,
  'B': 20,
  'C': 16,
  'D': 12,
  'E': 8,
  'U': 0
};

export interface CambridgeGrade {
  subject: string;
  level: 'A-Level' | 'AS-Level';
  grade: string; // A*, A, B, C, D, E, U
}

export interface CambridgeResult {
  grades: CambridgeGrade[];
  totalUCASPoints: number;
  aLevelCount: number;
  asLevelCount: number;
}

export interface CambridgeRequirement {
  minUCASPoints: number;
  requiredALevels?: string[]; // Subject names
  requiredASLevels?: string[];
  specificGrades?: Record<string, string>; // Subject -> Grade mapping
}

export const cambridgeService = {
  /**
   * Calculate UCAS points for a single grade
   */
  getUCASPoints: (grade: string, level: 'A-Level' | 'AS-Level'): number => {
    const pointsTable = level === 'A-Level' ? A_LEVEL_UCAS_POINTS : AS_LEVEL_UCAS_POINTS;
    return pointsTable[grade.toUpperCase()] || 0;
  },

  /**
   * Calculate total UCAS points from Cambridge grades
   */
  calculateTotalUCASPoints: (grades: CambridgeGrade[]): number => {
    return grades.reduce((total, grade) => {
      return total + cambridgeService.getUCASPoints(grade.grade, grade.level);
    }, 0);
  },

  /**
   * Create Cambridge result from grades
   */
  createResult: (grades: CambridgeGrade[]): CambridgeResult => {
    return {
      grades,
      totalUCASPoints: cambridgeService.calculateTotalUCASPoints(grades),
      aLevelCount: grades.filter(g => g.level === 'A-Level').length,
      asLevelCount: grades.filter(g => g.level === 'AS-Level').length
    };
  },

  /**
   * Check if Cambridge result meets requirement
   */
  meetsRequirement: (result: CambridgeResult, requirement: CambridgeRequirement): boolean => {
    // Check minimum UCAS points
    if (result.totalUCASPoints < requirement.minUCASPoints) {
      return false;
    }

    // Check required A-Levels
    if (requirement.requiredALevels) {
      const aLevelSubjects = result.grades
        .filter(g => g.level === 'A-Level')
        .map(g => g.subject);
      
      const hasAllRequired = requirement.requiredALevels.every(subject =>
        aLevelSubjects.includes(subject)
      );
      
      if (!hasAllRequired) {
        return false;
      }
    }

    // Check required AS-Levels
    if (requirement.requiredASLevels) {
      const asLevelSubjects = result.grades
        .filter(g => g.level === 'AS-Level')
        .map(g => g.subject);
      
      const hasAllRequired = requirement.requiredASLevels.every(subject =>
        asLevelSubjects.includes(subject)
      );
      
      if (!hasAllRequired) {
        return false;
      }
    }

    // Check specific grade requirements
    if (requirement.specificGrades) {
      for (const [subject, requiredGrade] of Object.entries(requirement.specificGrades)) {
        const grade = result.grades.find(g => g.subject === subject);
        if (!grade) {
          return false;
        }
        
        // Compare grades (A* > A > B > C > D > E > U)
        const gradeOrder = ['A*', 'A', 'B', 'C', 'D', 'E', 'U'];
        const gradeIndex = gradeOrder.indexOf(grade.grade.toUpperCase());
        const requiredIndex = gradeOrder.indexOf(requiredGrade.toUpperCase());
        
        if (gradeIndex > requiredIndex) {
          return false; // Grade is lower than required
        }
      }
    }

    return true;
  },

  /**
   * Convert UCAS points to grade equivalent (for display)
   */
  ucasToGradeEquivalent: (ucasPoints: number, level: 'A-Level' | 'AS-Level'): string => {
    const pointsTable = level === 'A-Level' ? A_LEVEL_UCAS_POINTS : AS_LEVEL_UCAS_POINTS;
    
    // Find the highest grade achievable with these points
    const sortedGrades = Object.entries(pointsTable)
      .sort(([, a], [, b]) => b - a);
    
    for (const [grade, points] of sortedGrades) {
      if (ucasPoints >= points) {
        return grade;
      }
    }
    
    return 'U';
  },

  /**
   * Get typical UCAS points for common subject combinations
   */
  getTypicalUCASPoints: (combination: string): number => {
    const combinations: Record<string, number> = {
      '3 A-Levels AAA': 144, // 48 * 3
      '3 A-Levels AAB': 136, // 48 + 48 + 40
      '3 A-Levels ABB': 128, // 48 + 40 + 40
      '3 A-Levels BBB': 120, // 40 * 3
      '3 A-Levels ABC': 120, // 48 + 40 + 32
      '3 A-Levels A*A*A': 168, // 56 * 3
      '3 A-Levels A*A*A*': 168, // 56 * 3
      '4 A-Levels AAAA': 192, // 48 * 4
      '2 A-Levels + 2 AS-Levels': 96, // Typical combination
    };
    
    return combinations[combination] || 0;
  },

  /**
   * Calculate minimum grades needed for target UCAS points
   */
  calculateMinimumGrades: (
    targetUCASPoints: number,
    subjectCount: number,
    level: 'A-Level' | 'AS-Level'
  ): string[] => {
    const pointsPerSubject = Math.ceil(targetUCASPoints / subjectCount);
    const pointsTable = level === 'A-Level' ? A_LEVEL_UCAS_POINTS : AS_LEVEL_UCAS_POINTS;
    
    // Find minimum grade needed
    const sortedGrades = Object.entries(pointsTable)
      .sort(([, a], [, b]) => b - a);
    
    let minGrade = 'E';
    for (const [grade, points] of sortedGrades) {
      if (pointsPerSubject >= points) {
        minGrade = grade;
        break;
      }
    }
    
    return Array(subjectCount).fill(minGrade);
  },

  /**
   * Format UCAS requirement for display
   */
  formatRequirement: (requirement: CambridgeRequirement): string => {
    const parts: string[] = [];
    
    if (requirement.minUCASPoints) {
      parts.push(`${requirement.minUCASPoints} UCAS points`);
    }
    
    if (requirement.requiredALevels && requirement.requiredALevels.length > 0) {
      parts.push(`${requirement.requiredALevels.length} A-Level${requirement.requiredALevels.length > 1 ? 's' : ''} in ${requirement.requiredALevels.join(', ')}`);
    }
    
    if (requirement.requiredASLevels && requirement.requiredASLevels.length > 0) {
      parts.push(`${requirement.requiredASLevels.length} AS-Level${requirement.requiredASLevels.length > 1 ? 's' : ''} in ${requirement.requiredASLevels.join(', ')}`);
    }
    
    if (requirement.specificGrades) {
      const gradeStrings = Object.entries(requirement.specificGrades)
        .map(([subject, grade]) => `${subject}: ${grade}`);
      parts.push(`Specific grades: ${gradeStrings.join(', ')}`);
    }
    
    return parts.join('; ');
  }
};
