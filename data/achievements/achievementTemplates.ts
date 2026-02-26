import { Achievement, AchievementCategory, AchievementLevel } from '../../types';

export interface AchievementTemplate {
  title: string;
  category: AchievementCategory;
  level?: AchievementLevel;
  description?: string;
  organization?: string;
  commonYears?: number[]; // Common years this is achieved
}

/**
 * Predefined achievement templates for common achievements
 */
export const ACHIEVEMENT_TEMPLATES: Record<string, Record<string, AchievementTemplate>> = {
  // Duke of Edinburgh Awards
  dukeOfEdinburgh: {
    bronze: {
      title: 'Duke of Edinburgh Bronze Award',
      category: 'award',
      level: 'bronze',
      description: 'Duke of Edinburgh International Award - Bronze Level',
      organization: 'Duke of Edinburgh International Award',
      commonYears: [10, 11, 12]
    },
    silver: {
      title: 'Duke of Edinburgh Silver Award',
      category: 'award',
      level: 'silver',
      description: 'Duke of Edinburgh International Award - Silver Level',
      organization: 'Duke of Edinburgh International Award',
      commonYears: [11, 12, 13]
    },
    gold: {
      title: 'Duke of Edinburgh Gold Award',
      category: 'award',
      level: 'gold',
      description: 'Duke of Edinburgh International Award - Gold Level',
      organization: 'Duke of Edinburgh International Award',
      commonYears: [12, 13]
    }
  },

  // Citizenship Awards
  citizenship: {
    local: {
      title: 'Local Citizenship Award',
      category: 'award',
      level: 'local',
      description: 'Recognition for outstanding contribution to local community',
      organization: 'Local Council',
      commonYears: [9, 10, 11, 12, 13]
    },
    regional: {
      title: 'Regional Citizenship Award',
      category: 'award',
      level: 'regional',
      description: 'Recognition for outstanding contribution to regional community',
      organization: 'Regional Council',
      commonYears: [11, 12, 13]
    },
    national: {
      title: 'National Citizenship Award',
      category: 'award',
      level: 'national',
      description: 'Recognition for outstanding contribution to national community',
      organization: 'National Government',
      commonYears: [12, 13]
    }
  },

  // Music Achievements - ABRSM
  musicABRSM: {
    grade1: { title: 'ABRSM Grade 1', category: 'music', level: 'grade-1', organization: 'ABRSM' },
    grade2: { title: 'ABRSM Grade 2', category: 'music', level: 'grade-2', organization: 'ABRSM' },
    grade3: { title: 'ABRSM Grade 3', category: 'music', level: 'grade-3', organization: 'ABRSM' },
    grade4: { title: 'ABRSM Grade 4', category: 'music', level: 'grade-4', organization: 'ABRSM' },
    grade5: { title: 'ABRSM Grade 5', category: 'music', level: 'grade-5', organization: 'ABRSM' },
    grade6: { title: 'ABRSM Grade 6', category: 'music', level: 'grade-6', organization: 'ABRSM' },
    grade7: { title: 'ABRSM Grade 7', category: 'music', level: 'grade-7', organization: 'ABRSM' },
    grade8: { title: 'ABRSM Grade 8', category: 'music', level: 'grade-8', organization: 'ABRSM' },
    diploma: { title: 'ABRSM Diploma', category: 'music', level: 'expert', organization: 'ABRSM' }
  },

  // Music Achievements - Trinity
  musicTrinity: {
    grade1: { title: 'Trinity Grade 1', category: 'music', level: 'grade-1', organization: 'Trinity College London' },
    grade2: { title: 'Trinity Grade 2', category: 'music', level: 'grade-2', organization: 'Trinity College London' },
    grade3: { title: 'Trinity Grade 3', category: 'music', level: 'grade-3', organization: 'Trinity College London' },
    grade4: { title: 'Trinity Grade 4', category: 'music', level: 'grade-4', organization: 'Trinity College London' },
    grade5: { title: 'Trinity Grade 5', category: 'music', level: 'grade-5', organization: 'Trinity College London' },
    grade6: { title: 'Trinity Grade 6', category: 'music', level: 'grade-6', organization: 'Trinity College London' },
    grade7: { title: 'Trinity Grade 7', category: 'music', level: 'grade-7', organization: 'Trinity College London' },
    grade8: { title: 'Trinity Grade 8', category: 'music', level: 'grade-8', organization: 'Trinity College London' }
  },

  // Music Achievements - NZMEB (New Zealand Music Examinations Board)
  musicNZMEB: {
    grade1: { title: 'NZMEB Grade 1', category: 'music', level: 'grade-1', organization: 'NZMEB' },
    grade2: { title: 'NZMEB Grade 2', category: 'music', level: 'grade-2', organization: 'NZMEB' },
    grade3: { title: 'NZMEB Grade 3', category: 'music', level: 'grade-3', organization: 'NZMEB' },
    grade4: { title: 'NZMEB Grade 4', category: 'music', level: 'grade-4', organization: 'NZMEB' },
    grade5: { title: 'NZMEB Grade 5', category: 'music', level: 'grade-5', organization: 'NZMEB' },
    grade6: { title: 'NZMEB Grade 6', category: 'music', level: 'grade-6', organization: 'NZMEB' },
    grade7: { title: 'NZMEB Grade 7', category: 'music', level: 'grade-7', organization: 'NZMEB' },
    grade8: { title: 'NZMEB Grade 8', category: 'music', level: 'grade-8', organization: 'NZMEB' }
  },

  // Leadership Roles
  leadership: {
    studentCouncil: {
      title: 'Student Council Member',
      category: 'leadership',
      level: 'intermediate',
      description: 'Elected member of student council',
      commonYears: [9, 10, 11, 12, 13]
    },
    studentCouncilPresident: {
      title: 'Student Council President',
      category: 'leadership',
      level: 'advanced',
      description: 'Elected president of student council',
      commonYears: [12, 13]
    },
    prefect: {
      title: 'School Prefect',
      category: 'leadership',
      level: 'advanced',
      description: 'Appointed school prefect',
      commonYears: [13]
    },
    headPrefect: {
      title: 'Head Prefect',
      category: 'leadership',
      level: 'expert',
      description: 'Appointed head prefect',
      commonYears: [13]
    },
    clubPresident: {
      title: 'Club President',
      category: 'leadership',
      level: 'intermediate',
      description: 'President of school club or society',
      commonYears: [10, 11, 12, 13]
    },
    houseCaptain: {
      title: 'House Captain',
      category: 'leadership',
      level: 'advanced',
      description: 'Captain of school house',
      commonYears: [12, 13]
    }
  },

  // Debate Competitions
  debate: {
    localWinner: {
      title: 'Local Debate Competition Winner',
      category: 'debate',
      level: 'local',
      description: 'Winner of local debate competition',
      commonYears: [9, 10, 11, 12, 13]
    },
    regionalWinner: {
      title: 'Regional Debate Competition Winner',
      category: 'debate',
      level: 'regional',
      description: 'Winner of regional debate competition',
      commonYears: [10, 11, 12, 13]
    },
    nationalFinalist: {
      title: 'National Debate Competition Finalist',
      category: 'debate',
      level: 'national',
      description: 'Finalist in national debate competition',
      commonYears: [11, 12, 13]
    },
    nationalWinner: {
      title: 'National Debate Competition Winner',
      category: 'debate',
      level: 'national',
      description: 'Winner of national debate competition',
      commonYears: [12, 13]
    },
    modelUN: {
      title: 'Model United Nations Participant',
      category: 'debate',
      level: 'intermediate',
      description: 'Participated in Model UN conference',
      commonYears: [10, 11, 12, 13]
    }
  },

  // Academic Competitions
  academy: {
    mathOlympiad: {
      title: 'Mathematics Olympiad Participant',
      category: 'academy',
      level: 'intermediate',
      description: 'Participated in Mathematics Olympiad',
      commonYears: [9, 10, 11, 12, 13]
    },
    scienceFair: {
      title: 'Science Fair Winner',
      category: 'academy',
      level: 'local',
      description: 'Winner of science fair competition',
      commonYears: [9, 10, 11, 12, 13]
    },
    robotics: {
      title: 'Robotics Competition Participant',
      category: 'academy',
      level: 'intermediate',
      description: 'Participated in robotics competition',
      commonYears: [10, 11, 12, 13]
    },
    codingCompetition: {
      title: 'Coding Competition Participant',
      category: 'academy',
      level: 'intermediate',
      description: 'Participated in coding/programming competition',
      commonYears: [10, 11, 12, 13]
    }
  },

  // Sports Achievements
  sports: {
    teamCaptain: {
      title: 'Sports Team Captain',
      category: 'sports',
      level: 'advanced',
      description: 'Captain of school sports team',
      commonYears: [11, 12, 13]
    },
    regionalChampion: {
      title: 'Regional Sports Champion',
      category: 'sports',
      level: 'regional',
      description: 'Regional level sports champion',
      commonYears: [10, 11, 12, 13]
    },
    nationalChampion: {
      title: 'National Sports Champion',
      category: 'sports',
      level: 'national',
      description: 'National level sports champion',
      commonYears: [11, 12, 13]
    },
    internationalRepresentative: {
      title: 'International Sports Representative',
      category: 'sports',
      level: 'international',
      description: 'Represented country in international competition',
      commonYears: [12, 13]
    }
  },

  // Communication Skills
  communication: {
    publicSpeaking: {
      title: 'Public Speaking Award',
      category: 'communication',
      level: 'intermediate',
      description: 'Recognition for public speaking ability',
      commonYears: [9, 10, 11, 12, 13]
    },
    writingAward: {
      title: 'Writing Award',
      category: 'communication',
      level: 'intermediate',
      description: 'Recognition for writing excellence',
      commonYears: [9, 10, 11, 12, 13]
    },
    journalism: {
      title: 'School Newspaper Editor',
      category: 'communication',
      level: 'advanced',
      description: 'Editor of school newspaper or magazine',
      commonYears: [11, 12, 13]
    }
  },

  // Cultural Activities
  culture: {
    culturalFestival: {
      title: 'Cultural Festival Participant',
      category: 'culture',
      level: 'intermediate',
      description: 'Participated in cultural festival',
      commonYears: [9, 10, 11, 12, 13]
    },
    languageProficiency: {
      title: 'Language Proficiency Certificate',
      category: 'culture',
      level: 'intermediate',
      description: 'Certificate of language proficiency',
      commonYears: [10, 11, 12, 13]
    },
    culturalLeadership: {
      title: 'Cultural Group Leader',
      category: 'culture',
      level: 'advanced',
      description: 'Leader of cultural group or club',
      commonYears: [10, 11, 12, 13]
    }
  },

  // Volunteer Work
  volunteer: {
    communityService: {
      title: 'Community Service Award',
      category: 'volunteer',
      level: 'intermediate',
      description: 'Recognition for community service',
      commonYears: [9, 10, 11, 12, 13]
    },
    volunteerHours: {
      title: 'Volunteer Hours Certificate',
      category: 'volunteer',
      level: 'intermediate',
      description: 'Certificate for volunteer hours completed',
      commonYears: [9, 10, 11, 12, 13]
    }
  }
};

/**
 * Get template by key path (e.g., "dukeOfEdinburgh.gold")
 */
export function getTemplate(category: string, level: string): AchievementTemplate | null {
  const templates = ACHIEVEMENT_TEMPLATES[category];
  if (!templates) return null;
  return templates[level] || null;
}

/**
 * Get all templates for a category
 */
export function getTemplatesForCategory(category: string): AchievementTemplate[] {
  const templates = ACHIEVEMENT_TEMPLATES[category];
  if (!templates) return [];
  return Object.values(templates);
}

/**
 * Create achievement from template
 */
export function createAchievementFromTemplate(
  template: AchievementTemplate,
  year: number,
  customTitle?: string,
  customDescription?: string
): Omit<Achievement, 'id' | 'relevanceScore'> {
  return {
    title: customTitle || template.title,
    category: template.category,
    level: template.level,
    description: customDescription || template.description,
    organization: template.organization,
    year,
    verification: undefined
  };
}

/**
 * Get quick-add templates (most common achievements)
 */
export function getQuickAddTemplates(): Array<{ category: string; templates: AchievementTemplate[] }> {
  return [
    {
      category: 'Awards',
      templates: [
        ACHIEVEMENT_TEMPLATES.dukeOfEdinburgh.bronze,
        ACHIEVEMENT_TEMPLATES.dukeOfEdinburgh.silver,
        ACHIEVEMENT_TEMPLATES.dukeOfEdinburgh.gold,
        ACHIEVEMENT_TEMPLATES.citizenship.local,
        ACHIEVEMENT_TEMPLATES.citizenship.regional
      ]
    },
    {
      category: 'Music',
      templates: [
        ACHIEVEMENT_TEMPLATES.musicABRSM.grade5,
        ACHIEVEMENT_TEMPLATES.musicABRSM.grade6,
        ACHIEVEMENT_TEMPLATES.musicABRSM.grade7,
        ACHIEVEMENT_TEMPLATES.musicABRSM.grade8
      ]
    },
    {
      category: 'Leadership',
      templates: [
        ACHIEVEMENT_TEMPLATES.leadership.studentCouncil,
        ACHIEVEMENT_TEMPLATES.leadership.studentCouncilPresident,
        ACHIEVEMENT_TEMPLATES.leadership.prefect,
        ACHIEVEMENT_TEMPLATES.leadership.clubPresident
      ]
    },
    {
      category: 'Debate',
      templates: [
        ACHIEVEMENT_TEMPLATES.debate.localWinner,
        ACHIEVEMENT_TEMPLATES.debate.regionalWinner,
        ACHIEVEMENT_TEMPLATES.debate.modelUN
      ]
    },
    {
      category: 'Sports',
      templates: [
        ACHIEVEMENT_TEMPLATES.sports.teamCaptain,
        ACHIEVEMENT_TEMPLATES.sports.regionalChampion,
        ACHIEVEMENT_TEMPLATES.sports.nationalChampion
      ]
    }
  ];
}

/**
 * Search templates by keyword
 */
export function searchTemplates(keyword: string): AchievementTemplate[] {
  const keywordLower = keyword.toLowerCase();
  const results: AchievementTemplate[] = [];

  Object.values(ACHIEVEMENT_TEMPLATES).forEach(categoryTemplates => {
    Object.values(categoryTemplates).forEach(template => {
      if (
        template.title.toLowerCase().includes(keywordLower) ||
        template.description?.toLowerCase().includes(keywordLower) ||
        template.category.toLowerCase().includes(keywordLower)
      ) {
        results.push(template);
      }
    });
  });

  return results;
}
